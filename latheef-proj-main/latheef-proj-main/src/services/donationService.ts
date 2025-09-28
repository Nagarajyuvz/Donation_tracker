import { Member, Donation, DashboardStats, EventSummary, Log } from '@/types/donation';

const STORAGE_KEYS = {
  MEMBERS: 'muslim-donations-members',
  DONATIONS: 'muslim-donations-donations',
  ADMIN: 'muslim-donations-admin',
  IS_LOGGED_IN: 'muslim-donations-logged-in',
  LOGIN_TIME: 'muslim-donations-login-time',
  LOGS: 'muslim-donations-logs'
};

// Default admin credentials (in production, this should be properly secured)
const DEFAULT_ADMIN = {
  username: 'admin',
  password: 'admin123' // In real app, this would be hashed
};

export class DonationService {
  // Authentication
  static login(username: string, password: string): boolean {
    if (username === DEFAULT_ADMIN.username && password === DEFAULT_ADMIN.password) {
      localStorage.setItem(STORAGE_KEYS.IS_LOGGED_IN, 'true');
      localStorage.setItem(STORAGE_KEYS.LOGIN_TIME, Date.now().toString());
      this.addLog('login', `User ${username} logged in`, 'Admin');
      return true;
    }
    return false;
  }

  static logout(): void {
    this.addLog('logout', 'User logged out', 'Admin');
    localStorage.removeItem(STORAGE_KEYS.IS_LOGGED_IN);
    localStorage.removeItem(STORAGE_KEYS.LOGIN_TIME);
  }

  static isLoggedIn(): boolean {
    const loggedIn = localStorage.getItem(STORAGE_KEYS.IS_LOGGED_IN) === 'true';
    if (!loggedIn) return false;

    const loginTime = localStorage.getItem(STORAGE_KEYS.LOGIN_TIME);
    if (!loginTime) return false;

    const elapsed = Date.now() - parseInt(loginTime);
    const expiryMs = 60 * 1000; // 60 seconds
    return elapsed < expiryMs;
  }

  // Members
  static getMembers(): Member[] {
    const data = localStorage.getItem(STORAGE_KEYS.MEMBERS);
    return data ? JSON.parse(data) : this.getInitialMembers();
  }

  static saveMember(member: Omit<Member, 'id'>): Member {
    const members = this.getMembers();
    const newMember: Member = {
      ...member,
      id: Date.now().toString()
    };
    members.push(newMember);
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
    this.addLog('add_member', `Added member: ${newMember.name}`, 'Admin');
    return newMember;
  }

  static updateMember(id: string, updates: Partial<Member>): boolean {
    const members = this.getMembers();
    const index = members.findIndex(m => m.id === id);
    if (index === -1) return false;

    const oldName = members[index].name;
    members[index] = { ...members[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(members));
    this.addLog('edit_member', `Edited member: ${oldName} -> ${members[index].name}`, 'Admin');
    return true;
  }

  static deleteMember(id: string): boolean {
    const members = this.getMembers();
    const memberToDelete = members.find(m => m.id === id);
    if (!memberToDelete) return false;

    const filteredMembers = members.filter(m => m.id !== id);
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(filteredMembers));
    this.addLog('delete_member', `Deleted member: ${memberToDelete.name}`, 'Admin');
    return true;
  }

  // Donations
  static getDonations(): Donation[] {
    const data = localStorage.getItem(STORAGE_KEYS.DONATIONS);
    return data ? JSON.parse(data) : [];
  }

  static saveDonation(donation: Omit<Donation, 'id'>): Donation {
    const donations = this.getDonations();
    const newDonation: Donation = {
      ...donation,
      id: Date.now().toString()
    };
    donations.push(newDonation);
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(donations));
    const memberName = this.getMembers().find(m => m.id === donation.memberId)?.name || 'Unknown';
    this.addLog('add_donation', `Added donation: ${memberName} - $${donation.amount}`, 'Admin');
    return newDonation;
  }

  static updateDonation(id: string, updates: Partial<Donation>): boolean {
    const donations = this.getDonations();
    const index = donations.findIndex(d => d.id === id);
    if (index === -1) return false;

    const oldAmount = donations[index].amount;
    donations[index] = { ...donations[index], ...updates };
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(donations));
    const memberName = this.getMembers().find(m => m.id === donations[index].memberId)?.name || 'Unknown';
    this.addLog('edit_donation', `Edited donation: ${memberName} - $${oldAmount} -> $${donations[index].amount}`, 'Admin');
    return true;
  }

  static deleteDonation(id: string): boolean {
    const donations = this.getDonations();
    const donationToDelete = donations.find(d => d.id === id);
    if (!donationToDelete) return false;

    const filteredDonations = donations.filter(d => d.id !== id);
    localStorage.setItem(STORAGE_KEYS.DONATIONS, JSON.stringify(filteredDonations));
    const memberName = this.getMembers().find(m => m.id === donationToDelete.memberId)?.name || 'Unknown';
    this.addLog('delete_donation', `Deleted donation: ${memberName} - $${donationToDelete.amount}`, 'Admin');
    return true;
  }

  // Dashboard Stats
  static getDashboardStats(): DashboardStats {
    const members = this.getMembers();
    const donations = this.getDonations();
    const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

    const activeMembers = members.filter(m => m.isActive);
    const thisMonthDonations = donations.filter(d => d.date.startsWith(currentMonth));
    const membersPaidThisMonth = new Set(thisMonthDonations.map(d => d.memberId)).size;

    return {
      totalMembers: members.length,
      activeMembers: activeMembers.length,
      totalDonationsThisMonth: thisMonthDonations.length,
      totalAmountThisMonth: thisMonthDonations.reduce((sum, d) => sum + d.amount, 0),
      membersPaidThisMonth,
      pendingPayments: activeMembers.length - membersPaidThisMonth,
      totalDonationsAllTime: donations.length,
      totalAmountAllTime: donations.reduce((sum, d) => sum + d.amount, 0)
    };
  }

  // Event summaries
  static getEventSummaries(): EventSummary[] {
    const donations = this.getDonations().filter(d => d.type === 'event' && d.eventName);
    const eventMap = new Map<string, Donation[]>();

    donations.forEach(donation => {
      const eventName = donation.eventName!;
      if (!eventMap.has(eventName)) {
        eventMap.set(eventName, []);
      }
      eventMap.get(eventName)!.push(donation);
    });

    return Array.from(eventMap.entries()).map(([eventName, donations]) => ({
      eventName,
      totalAmount: donations.reduce((sum, d) => sum + d.amount, 0),
      donorCount: new Set(donations.map(d => d.memberId)).size,
      donations
    }));
  }

  // Logging functions
  static addLog(action: string, details?: string, user: string = 'Admin'): void {
    const logs = this.getLogs();
    const newLog: Log = {
      id: Date.now().toString(),
      timestamp: new Date().toISOString(),
      action,
      details,
      user
    };
    logs.push(newLog);
    localStorage.setItem(STORAGE_KEYS.LOGS, JSON.stringify(logs));
  }

  static getLogs(): Log[] {
    const data = localStorage.getItem(STORAGE_KEYS.LOGS);
    return data ? JSON.parse(data) : [];
  }

  // Utility functions
  private static getInitialMembers(): Member[] {
    const initialMembers: Member[] = [
      {
        id: '1',
        name: 'Ahmed Hassan',
        email: 'ahmed.hassan@email.com',
        phone: '+1-555-0101',
        address: '123 Main St, City, State',
        joinDate: '2023-01-15',
        isActive: true,
        role: 'user'
      },
      {
        id: '2',
        name: 'Fatima Al-Zahra',
        email: 'fatima.zahra@email.com',
        phone: '+1-555-0102',
        address: '456 Oak Ave, City, State',
        joinDate: '2023-02-20',
        isActive: true,
        role: 'user'
      },
      {
        id: '3',
        name: 'Muhammad Omar',
        email: 'muhammad.omar@email.com',
        phone: '+1-555-0103',
        address: '789 Pine Rd, City, State',
        joinDate: '2023-03-10',
        isActive: true,
        role: 'user'
      }
    ];
    localStorage.setItem(STORAGE_KEYS.MEMBERS, JSON.stringify(initialMembers));
    return initialMembers;
  }
}