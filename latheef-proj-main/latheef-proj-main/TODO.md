# User Activity Logging Task

## Steps to Complete:

- [x] Update `src/types/donation.ts`: Add new `Log` interface { id: string; timestamp: string; action: string; details?: string; user: string; }.
- [x] Update `src/services/donationService.ts`:
  - Add STORAGE_KEYS.LOGS = 'muslim-donations-logs'.
  - Add static `addLog(action: string, details?: string, user: string = 'Admin')`: Creates log entry with timestamp and stores in localStorage.
  - Add static `getLogs(): Log[]`: Retrieves and parses logs from localStorage.
  - Integrate logging: In `login()` addLog('login'), `logout()` addLog('logout'), `saveMember()` addLog('add_member', member.name), `updateMember()` addLog('edit_member', oldName or details), `deleteMember()` addLog('delete_member', memberName), `saveDonation()` addLog('add_donation', member and amount), `updateDonation()` addLog('edit_donation', old/new amount), `deleteDonation()` addLog('delete_donation', member and amount).
- [x] Update `src/components/Navigation.tsx`: Add menu item { id: 'logs', label: 'Logs', icon: FileText } to menuItems array.
- [x] Update `src/pages/Index.tsx`: Import LogsPage and add rendering for currentPage === 'logs' && <LogsPage />.
- [x] Create new `src/components/LogsPage.tsx`: Display logs in a table (columns: Timestamp, Action, Details, User) with search/filter. Use existing UI components (Table, Input, Badge for actions). Added badge variants for donation actions.
- [ ] Test: Perform actions (login, add/edit/delete member, add/edit/delete donation, logout), verify logs in Logs page, persistence on reload, search functionality.
- [x] Optionally add clear logs button in LogsPage.
- [x] Update TODO.md with completion status.
