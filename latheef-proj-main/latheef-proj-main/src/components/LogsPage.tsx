import { useState, useEffect } from 'react';
import { DonationService } from '@/services/donationService';
import { Log } from '@/types/donation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';

export const LogsPage = () => {
  const [logs, setLogs] = useState<Log[]>([]);
  const [filteredLogs, setFilteredLogs] = useState<Log[]>([]);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    loadLogs();
  }, []);

  useEffect(() => {
    if (searchTerm) {
      const filtered = logs.filter(log =>
        log.action.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.details?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        log.user.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredLogs(filtered);
    } else {
      setFilteredLogs(logs);
    }
  }, [logs, searchTerm]);

  const loadLogs = () => {
    const allLogs = DonationService.getLogs();
    setLogs(allLogs);
  };

  const clearLogs = () => {
    localStorage.removeItem('muslim-donations-logs');
    setLogs([]);
    toast.success('All logs cleared');
  };

  const formatTimestamp = (timestamp: string) => {
    return new Date(timestamp).toLocaleString();
  };

  const getActionBadgeVariant = (action: string) => {
    switch (action) {
      case 'login': return 'default';
      case 'logout': return 'secondary';
      case 'add_member': return 'default';
      case 'edit_member': return 'outline';
      case 'delete_member': return 'destructive';
      case 'add_donation': return 'default';
      case 'edit_donation': return 'outline';
      case 'delete_donation': return 'destructive';
      default: return 'secondary';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-arabic font-bold text-primary">Activity Logs</h2>
          <p className="text-muted-foreground">View and search user activity logs</p>
        </div>
        <Button variant="destructive" onClick={clearLogs}>
          <Trash2 className="w-4 h-4 mr-2" />
          Clear All Logs
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Search Logs</CardTitle>
          <CardDescription>Filter logs by action, details, or user</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search logs..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Log Entries ({filteredLogs.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredLogs.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">
              {logs.length === 0 ? 'No logs available' : 'No logs match your search'}
            </p>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Timestamp</TableHead>
                  <TableHead>Action</TableHead>
                  <TableHead>Details</TableHead>
                  <TableHead>User</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredLogs.map((log) => (
                  <TableRow key={log.id}>
                    <TableCell className="font-mono text-sm">
                      {formatTimestamp(log.timestamp)}
                    </TableCell>
                    <TableCell>
                      <Badge variant={getActionBadgeVariant(log.action)}>
                        {log.action.replace('_', ' ')}
                      </Badge>
                    </TableCell>
                    <TableCell>{log.details || '-'}</TableCell>
                    <TableCell>{log.user}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
