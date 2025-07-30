import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { Search as SearchIcon, Download, SortAsc, SortDesc, Eye, Calendar, Tag, Building, User } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ApprovedName {
  id: string;
  approved_name: string;
  product_description: string;
  category: string;
  target_audience: string;
  geographic_scope: string;
  launch_date: string;
  department: string;
  approver_name: string;
  tags: string[];
  keywords: string;
  budget_range: string;
  launch_timeline: string;
  created_by_name: string;
  created_at: string;
}

type SortField = keyof ApprovedName;
type SortDirection = 'asc' | 'desc';

export const Search: React.FC = () => {
  const { isReviewer } = useAuth();
  const { toast } = useToast();
  
  const [approvedNames, setApprovedNames] = useState<ApprovedName[]>([]);
  const [filteredNames, setFilteredNames] = useState<ApprovedName[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedName, setSelectedName] = useState<ApprovedName | null>(null);
  
  // Search and filters
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  
  // Sorting
  const [sortField, setSortField] = useState<SortField>('created_at');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');

  useEffect(() => {
    fetchApprovedNames();
  }, []);

  useEffect(() => {
    filterAndSortNames();
  }, [searchTerm, categoryFilter, departmentFilter, approvedNames, sortField, sortDirection]);

  const fetchApprovedNames = async () => {
    try {
      const { data, error } = await supabase
        .from('approved_names')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setApprovedNames(data || []);
    } catch (error: any) {
      toast({
        title: "Error loading approved names",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const filterAndSortNames = () => {
    let filtered = [...approvedNames];

    // Apply filters
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(name => 
        name.approved_name?.toLowerCase().includes(term) ||
        name.product_description?.toLowerCase().includes(term) ||
        name.category?.toLowerCase().includes(term) ||
        name.target_audience?.toLowerCase().includes(term) ||
        name.keywords?.toLowerCase().includes(term) ||
        name.tags?.some(tag => tag.toLowerCase().includes(term))
      );
    }

    if (categoryFilter && categoryFilter !== 'all') {
      filtered = filtered.filter(name => name.category === categoryFilter);
    }

    if (departmentFilter && departmentFilter !== 'all') {
      filtered = filtered.filter(name => name.department === departmentFilter);
    }

    // Apply sorting
    filtered.sort((a, b) => {
      const aValue = a[sortField] || '';
      const bValue = b[sortField] || '';
      
      if (sortDirection === 'asc') {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setFilteredNames(filtered);
  };

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const exportToCSV = () => {
    const headers = isReviewer 
      ? ['Name', 'Description', 'Category', 'Target Audience', 'Geographic Scope', 'Department', 'Approver', 'Budget Range', 'Launch Timeline', 'Launch Date', 'Created Date', 'Tags']
      : ['Name', 'Description', 'Category', 'Target Audience', 'Geographic Scope', 'Launch Date', 'Tags'];
    
    const csvData = filteredNames.map(name => {
      const baseData = [
        name.approved_name || '',
        name.product_description || '',
        name.category || '',
        name.target_audience || '',
        name.geographic_scope || '',
      ];
      
      if (isReviewer) {
        return [
          ...baseData,
          name.department || '',
          name.approver_name || '',
          name.budget_range || '',
          name.launch_timeline || '',
          name.launch_date || '',
          new Date(name.created_at).toLocaleDateString(),
          name.tags?.join('; ') || ''
        ];
      } else {
        return [
          ...baseData,
          name.launch_date || '',
          name.tags?.join('; ') || ''
        ];
      }
    });

    const csvContent = [headers, ...csvData]
      .map(row => row.map(cell => `"${cell}"`).join(','))
      .join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', `approved-names-${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    toast({
      title: "Export successful",
      description: `Downloaded ${filteredNames.length} records as CSV.`,
    });
  };

  const getUniqueValues = (key: keyof ApprovedName) => {
    const values = approvedNames
      .map(name => name[key])
      .filter(Boolean)
      .filter((value, index, arr) => arr.indexOf(value) === index);
    return values as string[];
  };

  const SortableHeader: React.FC<{ field: SortField; children: React.ReactNode }> = ({ field, children }) => (
    <button
      onClick={() => handleSort(field)}
      className={cn(
        "flex items-center space-x-1 text-left font-medium hover:text-primary transition-colors",
        sortField === field && "text-primary"
      )}
    >
      <span>{children}</span>
      {sortField === field && (
        sortDirection === 'asc' ? <SortAsc className="h-4 w-4" /> : <SortDesc className="h-4 w-4" />
      )}
    </button>
  );

  // Fields visible to submitters vs reviewers
  const getVisibleFields = (name: ApprovedName) => {
    const baseFields = {
      'Product Name': name.approved_name,
      'Description': name.product_description,
      'Category': name.category,
      'Target Audience': name.target_audience,
      'Geographic Scope': name.geographic_scope,
      'Launch Date': name.launch_date ? new Date(name.launch_date).toLocaleDateString() : 'N/A',
    };

    if (isReviewer) {
      return {
        ...baseFields,
        'Department': name.department || 'N/A',
        'Approved By': name.approver_name || 'N/A',
        'Budget Range': name.budget_range || 'N/A',
        'Launch Timeline': name.launch_timeline || 'N/A',
        'Created By': name.created_by_name || 'N/A',
        'Created Date': new Date(name.created_at).toLocaleDateString(),
      };
    }

    return baseFields;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <SearchIcon className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading approved names...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <div className="flex justify-between items-start">
            <div>
              <h1 className="text-3xl font-bold text-foreground mb-2">Approved Names Database</h1>
              <p className="text-muted-foreground">
                Browse, search, and export approved product names.
              </p>
            </div>
            <Button onClick={exportToCSV} className="flex items-center space-x-2">
              <Download className="h-4 w-4" />
              <span>Export CSV</span>
            </Button>
          </div>
        </div>

        {/* Search and Filters */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <SearchIcon className="h-5 w-5" />
              <span>Search & Filter</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <div className="relative">
                  <SearchIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search names, descriptions, categories..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-9"
                  />
                </div>
              </div>
              <div>
                <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by category" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Categories</SelectItem>
                    {getUniqueValues('category').map(category => (
                      <SelectItem key={category} value={category}>{category}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
                  <SelectTrigger>
                    <SelectValue placeholder="Filter by department" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Departments</SelectItem>
                    {getUniqueValues('department').map(department => (
                      <SelectItem key={department} value={department}>{department}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Results Summary */}
        <div className="mb-6 flex justify-between items-center">
          <p className="text-muted-foreground">
            Showing {filteredNames.length} of {approvedNames.length} approved names
          </p>
          <Badge variant="outline" className="text-xs">
            {isReviewer ? 'Reviewer View' : 'Submitter View'}
          </Badge>
        </div>

        {/* Data Table */}
        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-muted">
                  <tr>
                    <th className="px-4 py-3 text-left">
                      <SortableHeader field="approved_name">Product Name</SortableHeader>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <SortableHeader field="category">Category</SortableHeader>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <SortableHeader field="target_audience">Target Audience</SortableHeader>
                    </th>
                    <th className="px-4 py-3 text-left">
                      <SortableHeader field="launch_date">Launch Date</SortableHeader>
                    </th>
                    {isReviewer && (
                      <th className="px-4 py-3 text-left">
                        <SortableHeader field="department">Department</SortableHeader>
                      </th>
                    )}
                    <th className="px-4 py-3 text-left">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredNames.map((name, index) => (
                    <tr key={name.id} className={cn(
                      "border-b hover:bg-muted/50 transition-colors",
                      index % 2 === 0 ? "bg-background" : "bg-muted/20"
                    )}>
                      <td className="px-4 py-3 font-medium">{name.approved_name}</td>
                      <td className="px-4 py-3">
                        {name.category && (
                          <Badge variant="secondary" className="text-xs">
                            {name.category}
                          </Badge>
                        )}
                      </td>
                      <td className="px-4 py-3 text-sm text-muted-foreground">
                        {name.target_audience || 'N/A'}
                      </td>
                      <td className="px-4 py-3 text-sm">
                        {name.launch_date ? new Date(name.launch_date).toLocaleDateString() : 'N/A'}
                      </td>
                      {isReviewer && (
                        <td className="px-4 py-3 text-sm">{name.department || 'N/A'}</td>
                      )}
                      <td className="px-4 py-3">
                        <Dialog>
                          <DialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => setSelectedName(name)}
                              className="flex items-center space-x-1"
                            >
                              <Eye className="h-4 w-4" />
                              <span>View</span>
                            </Button>
                          </DialogTrigger>
                          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
                            <DialogHeader>
                              <DialogTitle className="flex items-center space-x-2">
                                <span>{name.approved_name}</span>
                                <Badge variant="outline" className="text-xs">
                                  {isReviewer ? 'Full Details' : 'Public View'}
                                </Badge>
                              </DialogTitle>
                              <DialogDescription>
                                {name.product_description}
                              </DialogDescription>
                            </DialogHeader>
                            <div className="space-y-4">
                              {Object.entries(getVisibleFields(name)).map(([label, value]) => (
                                <div key={label} className="grid grid-cols-3 gap-4">
                                  <div className="font-medium text-sm">{label}:</div>
                                  <div className="col-span-2 text-sm text-muted-foreground">{value}</div>
                                </div>
                              ))}
                              {name.tags && name.tags.length > 0 && (
                                <div>
                                  <div className="font-medium text-sm mb-2">Tags:</div>
                                  <div className="flex flex-wrap gap-1">
                                    {name.tags.map((tag, index) => (
                                      <Badge key={index} variant="outline" className="text-xs">
                                        <Tag className="h-2 w-2 mr-1" />
                                        {tag}
                                      </Badge>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          </DialogContent>
                        </Dialog>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </CardContent>
        </Card>

        {/* Empty State */}
        {filteredNames.length === 0 && !loading && (
          <div className="text-center py-16">
            <SearchIcon className="h-16 w-16 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-medium mb-2">No names found</h3>
            <p className="text-muted-foreground mb-4">
              {searchTerm || categoryFilter !== 'all' || departmentFilter !== 'all'
                ? "Try adjusting your search criteria or filters."
                : "No approved names have been added to the database yet."}
            </p>
            {(searchTerm || categoryFilter !== 'all' || departmentFilter !== 'all') && (
              <Button
                variant="outline"
                onClick={() => {
                  setSearchTerm('');
                  setCategoryFilter('all');
                  setDepartmentFilter('all');
                }}
              >
                Clear all filters
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};