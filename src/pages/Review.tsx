import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { ClipboardList, Clock, User, Calendar, CheckCircle, XCircle, AlertCircle, Eye, Edit } from 'lucide-react';

interface Submission {
  id: string;
  product_name: string;
  product_description: string;
  product_category: string;
  target_audience: string;
  geographic_scope: string;
  product_type: string;
  launch_timeline: string;
  budget_range: string;
  competition_analysis: string;
  key_features: string;
  unique_value_proposition: string;
  brand_guidelines: string;
  trademark_considerations: string;
  domain_availability: string;
  social_media_availability: string;
  cultural_considerations: string;
  regulatory_requirements: string;
  stakeholder_preferences: string;
  previous_names_considered: string;
  naming_rationale: string;
  additional_notes: string;
  status: string;
  priority_level: string;
  created_at: string;
  user_id: string;
  profiles?: {
    full_name: string;
    department: string;
  } | null;
}

export const Review: React.FC = () => {
  const { user, isReviewer } = useAuth();
  const { toast } = useToast();
  
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [loading, setLoading] = useState(true);
  const [reviewing, setReviewing] = useState(false);
  const [showDetailDialog, setShowDetailDialog] = useState(false);
  
  const [reviewData, setReviewData] = useState({
    decision: '',
    feedback: '',
    suggested_changes: '',
    reviewer_notes: ''
  });

  // Editable fields for reviewers
  const [editableSubmission, setEditableSubmission] = useState<Partial<Submission>>({});

  useEffect(() => {
    if (!isReviewer) {
      toast({
        title: "Access denied",
        description: "You need reviewer permissions to access this page.",
        variant: "destructive",
      });
      return;
    }
    fetchSubmissions();
  }, [isReviewer]);

  const fetchSubmissions = async () => {
    try {
      const { data, error } = await supabase
        .from('submissions')
        .select(`
          id,
          product_name,
          product_description,
          product_category,
          target_audience,
          geographic_scope,
          product_type,
          launch_timeline,
          budget_range,
          competition_analysis,
          key_features,
          unique_value_proposition,
          brand_guidelines,
          trademark_considerations,
          domain_availability,
          social_media_availability,
          cultural_considerations,
          regulatory_requirements,
          stakeholder_preferences,
          previous_names_considered,
          naming_rationale,
          additional_notes,
          status,
          priority_level,
          created_at,
          user_id,
          profiles:user_id (
            full_name,
            department
          )
        `)
        .in('status', ['pending', 'under_review'])
        .order('created_at', { ascending: false });

      if (error) throw error;
      setSubmissions((data as any) || []);
    } catch (error: any) {
      toast({
        title: "Error loading submissions",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const selectSubmissionForReview = (submission: Submission) => {
    setSelectedSubmission(submission);
    setEditableSubmission({ ...submission });
    setReviewData({
      decision: '',
      feedback: '',
      suggested_changes: '',
      reviewer_notes: ''
    });
  };

  const handleEditableFieldChange = (field: keyof Submission, value: string) => {
    setEditableSubmission(prev => ({ ...prev, [field]: value }));
  };

  const handleReviewSubmit = async () => {
    if (!selectedSubmission || !user || !reviewData.decision) return;

    setReviewing(true);
    try {
      // Get reviewer profile
      const { data: reviewerProfile } = await supabase
        .from('profiles')
        .select('full_name')
        .eq('user_id', user.id)
        .single();

      // Create review record
      const { data: reviewRecord, error: reviewError } = await supabase
        .from('reviews')
        .insert({
          submission_id: selectedSubmission.id,
          reviewer_id: user.id,
          decision: reviewData.decision,
          feedback: reviewData.feedback,
          suggested_changes: reviewData.suggested_changes,
          reviewer_notes: reviewData.reviewer_notes,
          // Use edited fields if they exist, otherwise use original
          final_product_name: editableSubmission.product_name || selectedSubmission.product_name,
          final_product_description: editableSubmission.product_description || selectedSubmission.product_description,
          final_product_category: editableSubmission.product_category || selectedSubmission.product_category,
          final_target_audience: editableSubmission.target_audience || selectedSubmission.target_audience,
          final_geographic_scope: editableSubmission.geographic_scope || selectedSubmission.geographic_scope,
          final_product_type: editableSubmission.product_type || selectedSubmission.product_type,
          final_launch_timeline: editableSubmission.launch_timeline || selectedSubmission.launch_timeline,
          final_budget_range: editableSubmission.budget_range || selectedSubmission.budget_range,
          final_competition_analysis: editableSubmission.competition_analysis || selectedSubmission.competition_analysis,
          final_key_features: editableSubmission.key_features || selectedSubmission.key_features,
          final_unique_value_proposition: editableSubmission.unique_value_proposition || selectedSubmission.unique_value_proposition,
          final_brand_guidelines: editableSubmission.brand_guidelines || selectedSubmission.brand_guidelines,
          final_trademark_considerations: editableSubmission.trademark_considerations || selectedSubmission.trademark_considerations,
          final_domain_availability: editableSubmission.domain_availability || selectedSubmission.domain_availability,
          final_social_media_availability: editableSubmission.social_media_availability || selectedSubmission.social_media_availability,
          final_cultural_considerations: editableSubmission.cultural_considerations || selectedSubmission.cultural_considerations,
          final_regulatory_requirements: editableSubmission.regulatory_requirements || selectedSubmission.regulatory_requirements,
          final_stakeholder_preferences: editableSubmission.stakeholder_preferences || selectedSubmission.stakeholder_preferences,
          final_previous_names_considered: editableSubmission.previous_names_considered || selectedSubmission.previous_names_considered,
          final_naming_rationale: editableSubmission.naming_rationale || selectedSubmission.naming_rationale,
          final_additional_notes: editableSubmission.additional_notes || selectedSubmission.additional_notes
        })
        .select()
        .single();

      if (reviewError) throw reviewError;

      // Update submission status
      const { error: updateError } = await supabase
        .from('submissions')
        .update({ status: reviewData.decision === 'approved' ? 'approved' : 'rejected' })
        .eq('id', selectedSubmission.id);

      if (updateError) throw updateError;

      // If approved, add to approved_names table
      if (reviewData.decision === 'approved') {
        const finalName = editableSubmission.product_name || selectedSubmission.product_name;
        const finalDescription = editableSubmission.product_description || selectedSubmission.product_description;
        const finalCategory = editableSubmission.product_category || selectedSubmission.product_category;
        
        const { error: approvedError } = await supabase
          .from('approved_names')
          .insert({
            submission_id: selectedSubmission.id,
            review_id: reviewRecord.id,
            approved_name: finalName,
            product_description: finalDescription,
            category: finalCategory,
            target_audience: editableSubmission.target_audience || selectedSubmission.target_audience,
            geographic_scope: editableSubmission.geographic_scope || selectedSubmission.geographic_scope,
            department: selectedSubmission.profiles?.department || 'Unknown',
            approver_name: reviewerProfile?.full_name || 'Unknown',
            budget_range: editableSubmission.budget_range || selectedSubmission.budget_range,
            launch_timeline: editableSubmission.launch_timeline || selectedSubmission.launch_timeline,
            created_by_name: selectedSubmission.profiles?.full_name || 'Unknown',
            keywords: `${finalName} ${finalCategory} ${editableSubmission.target_audience || selectedSubmission.target_audience}`.toLowerCase()
          });

        if (approvedError) throw approvedError;
      }

      toast({
        title: "Review submitted successfully!",
        description: `The request has been ${reviewData.decision}.`,
      });

      // Reset form and refresh data
      setReviewData({ decision: '', feedback: '', suggested_changes: '', reviewer_notes: '' });
      setSelectedSubmission(null);
      setEditableSubmission({});
      fetchSubmissions();
    } catch (error: any) {
      toast({
        title: "Review submission failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setReviewing(false);
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'urgent': return 'bg-destructive text-white';
      case 'high': return 'bg-warning text-black';
      case 'medium': return 'bg-primary text-white';
      default: return 'bg-muted text-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'approved': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'rejected': return <XCircle className="h-4 w-4 text-destructive" />;
      case 'under_review': return <AlertCircle className="h-4 w-4 text-warning" />;
      default: return <Clock className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const editableFields = [
    { key: 'product_name', label: 'Product Name', type: 'input' },
    { key: 'product_description', label: 'Product Description', type: 'textarea' },
    { key: 'product_category', label: 'Product Category', type: 'input' },
    { key: 'target_audience', label: 'Target Audience', type: 'textarea' },
    { key: 'geographic_scope', label: 'Geographic Scope', type: 'input' },
    { key: 'launch_timeline', label: 'Launch Timeline', type: 'input' },
    { key: 'budget_range', label: 'Budget Range', type: 'input' },
    { key: 'naming_rationale', label: 'Naming Rationale', type: 'textarea' },
  ];

  if (!isReviewer) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardContent className="py-16 text-center">
            <XCircle className="h-12 w-12 text-destructive mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">Access Denied</h3>
            <p className="text-muted-foreground">
              You need reviewer permissions to access this page.
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center">
          <ClipboardList className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground">Loading submissions...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Name Evaluation Dashboard</h1>
          <p className="text-muted-foreground">
            Review, evaluate, and approve name requests from submitters.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Submissions Queue */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle>Pending Reviews ({submissions.length})</CardTitle>
                <CardDescription>Click on a request to begin evaluation</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 max-h-96 overflow-y-auto">
                {submissions.map((submission) => (
                  <div
                    key={submission.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-colors hover:bg-muted ${
                      selectedSubmission?.id === submission.id ? 'border-primary bg-muted' : 'border-border'
                    }`}
                    onClick={() => selectSubmissionForReview(submission)}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h3 className="font-medium text-sm line-clamp-2">{submission.product_name}</h3>
                      <Badge 
                        variant="secondary" 
                        className={`text-xs ${getPriorityColor(submission.priority_level)}`}
                      >
                        {submission.priority_level}
                      </Badge>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground mb-2">
                      <User className="h-3 w-3" />
                      <span>{submission.profiles?.full_name || 'Unknown'}</span>
                      <span>•</span>
                      <span>{submission.profiles?.department || 'N/A'}</span>
                    </div>
                    <div className="flex items-center space-x-2 text-xs text-muted-foreground">
                      <Calendar className="h-3 w-3" />
                      <span>{new Date(submission.created_at).toLocaleDateString()}</span>
                      {getStatusIcon(submission.status)}
                      <span className="capitalize">{submission.status.replace('_', ' ')}</span>
                    </div>
                  </div>
                ))}
                {submissions.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    <ClipboardList className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No pending requests to review</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Review Panel */}
          <div className="lg:col-span-2">
            {selectedSubmission ? (
              <div className="space-y-6">
                {/* Submission Overview */}
                <Card>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="flex items-center space-x-2">
                          <span>{selectedSubmission.product_name}</span>
                          <Badge variant="outline">{selectedSubmission.priority_level} priority</Badge>
                        </CardTitle>
                        <CardDescription className="mt-2">
                          {selectedSubmission.product_description}
                        </CardDescription>
                      </div>
                      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
                        <DialogTrigger asChild>
                          <Button variant="outline" size="sm">
                            <Eye className="h-4 w-4 mr-2" />
                            View All Details
                          </Button>
                        </DialogTrigger>
                        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>{selectedSubmission.product_name}</DialogTitle>
                            <DialogDescription>Complete submission details</DialogDescription>
                          </DialogHeader>
                          <div className="grid grid-cols-1 gap-4 mt-4">
                            {Object.entries(selectedSubmission).map(([key, value]) => {
                              if (['id', 'user_id', 'created_at', 'status', 'profiles'].includes(key)) return null;
                              const label = key.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
                              return (
                                <div key={key} className="grid grid-cols-3 gap-4">
                                  <div className="font-medium text-sm">{label}:</div>
                                  <div className="col-span-2 text-sm text-muted-foreground">{value || 'N/A'}</div>
                                </div>
                              );
                            })}
                          </div>
                        </DialogContent>
                      </Dialog>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium">Submitter:</span> {selectedSubmission.profiles?.full_name || 'Unknown'}
                      </div>
                      <div>
                        <span className="font-medium">Department:</span> {selectedSubmission.profiles?.department || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Category:</span> {selectedSubmission.product_category || 'N/A'}
                      </div>
                      <div>
                        <span className="font-medium">Target Audience:</span> {selectedSubmission.target_audience || 'N/A'}
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Editable Fields */}
                <Card>
                  <CardHeader>
                    <CardTitle className="flex items-center space-x-2">
                      <Edit className="h-5 w-5" />
                      <span>Edit Submission Details</span>
                    </CardTitle>
                    <CardDescription>
                      Make any necessary changes to the submission before approval
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {editableFields.map((field) => (
                      <div key={field.key} className="space-y-2">
                        <Label htmlFor={field.key}>{field.label}</Label>
                        {field.type === 'textarea' ? (
                          <Textarea
                            id={field.key}
                            value={String(editableSubmission[field.key as keyof Submission] || selectedSubmission[field.key as keyof Submission] || '')}
                            onChange={(e) => handleEditableFieldChange(field.key as keyof Submission, e.target.value)}
                            rows={3}
                          />
                        ) : (
                          <Input
                            id={field.key}
                            value={String(editableSubmission[field.key as keyof Submission] || selectedSubmission[field.key as keyof Submission] || '')}
                            onChange={(e) => handleEditableFieldChange(field.key as keyof Submission, e.target.value)}
                          />
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Review Form */}
                <Card>
                  <CardHeader>
                    <CardTitle>Submit Evaluation</CardTitle>
                    <CardDescription>Provide your decision and feedback</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <Label>Decision *</Label>
                      <Select value={reviewData.decision} onValueChange={(value) => setReviewData(prev => ({ ...prev, decision: value }))}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select your decision" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="approved">Approve</SelectItem>
                          <SelectItem value="rejected">Reject</SelectItem>
                          <SelectItem value="needs_revision">Needs Revision</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    <div className="space-y-2">
                      <Label>Feedback for Submitter</Label>
                      <Textarea
                        value={reviewData.feedback}
                        onChange={(e) => setReviewData(prev => ({ ...prev, feedback: e.target.value }))}
                        placeholder="Provide feedback that will be shared with the submitter..."
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Suggested Changes (Optional)</Label>
                      <Textarea
                        value={reviewData.suggested_changes}
                        onChange={(e) => setReviewData(prev => ({ ...prev, suggested_changes: e.target.value }))}
                        placeholder="Suggest specific improvements..."
                        rows={3}
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Internal Notes (Optional)</Label>
                      <Textarea
                        value={reviewData.reviewer_notes}
                        onChange={(e) => setReviewData(prev => ({ ...prev, reviewer_notes: e.target.value }))}
                        placeholder="Internal notes for reviewer records only..."
                        rows={2}
                      />
                    </div>

                    <Button 
                      onClick={handleReviewSubmit}
                      disabled={!reviewData.decision || reviewing}
                      className="w-full"
                      size="lg"
                    >
                      {reviewing ? "Processing..." : "Submit Evaluation"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
            ) : (
              <Card>
                <CardContent className="py-16">
                  <div className="text-center">
                    <ClipboardList className="h-16 w-16 text-muted-foreground mx-auto mb-6" />
                    <h3 className="text-xl font-medium mb-3">Select a Request to Evaluate</h3>
                    <p className="text-muted-foreground max-w-md mx-auto">
                      Choose a name request from the queue to begin your evaluation. You can review all details, 
                      make edits, and provide your decision.
                    </p>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};