import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/components/auth/AuthProvider';
import { FileText, Send } from 'lucide-react';

export const Submit: React.FC = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  
  const [formData, setFormData] = useState({
    product_name: '',
    product_description: '',
    product_category: '',
    target_audience: '',
    geographic_scope: '',
    product_type: '',
    launch_timeline: '',
    budget_range: '',
    competition_analysis: '',
    key_features: '',
    unique_value_proposition: '',
    brand_guidelines: '',
    trademark_considerations: '',
    domain_availability: '',
    social_media_availability: '',
    cultural_considerations: '',
    regulatory_requirements: '',
    stakeholder_preferences: '',
    previous_names_considered: '',
    naming_rationale: '',
    additional_notes: '',
    priority_level: 'medium'
  });

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const { error } = await supabase
        .from('submissions')
        .insert({
          ...formData,
          user_id: user.id
        });

      if (error) throw error;

      toast({
        title: "Request submitted successfully!",
        description: "Your name request has been submitted for review.",
      });

      // Reset form
      setFormData({
        product_name: '',
        product_description: '',
        product_category: '',
        target_audience: '',
        geographic_scope: '',
        product_type: '',
        launch_timeline: '',
        budget_range: '',
        competition_analysis: '',
        key_features: '',
        unique_value_proposition: '',
        brand_guidelines: '',
        trademark_considerations: '',
        domain_availability: '',
        social_media_availability: '',
        cultural_considerations: '',
        regulatory_requirements: '',
        stakeholder_preferences: '',
        previous_names_considered: '',
        naming_rationale: '',
        additional_notes: '',
        priority_level: 'medium'
      });
    } catch (error: any) {
      toast({
        title: "Submission failed",
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const formSections = [
    {
      title: "Basic Product Information",
      icon: FileText,
      fields: [
        { key: 'product_name', label: 'Proposed Product Name', type: 'input', required: true },
        { key: 'product_description', label: 'Product Description', type: 'textarea', required: true },
        { key: 'product_category', label: 'Product Category', type: 'input' },
        { key: 'product_type', label: 'Product Type', type: 'input' }
      ]
    },
    {
      title: "Target Market & Scope",
      icon: FileText,
      fields: [
        { key: 'target_audience', label: 'Target Audience', type: 'textarea' },
        { key: 'geographic_scope', label: 'Geographic Scope', type: 'input' },
        { key: 'launch_timeline', label: 'Launch Timeline', type: 'input' },
        { key: 'budget_range', label: 'Budget Range', type: 'input' }
      ]
    },
    {
      title: "Competitive Analysis",
      icon: FileText,
      fields: [
        { key: 'competition_analysis', label: 'Competition Analysis', type: 'textarea' },
        { key: 'key_features', label: 'Key Features', type: 'textarea' },
        { key: 'unique_value_proposition', label: 'Unique Value Proposition', type: 'textarea' }
      ]
    },
    {
      title: "Brand & Legal Considerations",
      icon: FileText,
      fields: [
        { key: 'brand_guidelines', label: 'Brand Guidelines', type: 'textarea' },
        { key: 'trademark_considerations', label: 'Trademark Considerations', type: 'textarea' },
        { key: 'domain_availability', label: 'Domain Availability', type: 'input' },
        { key: 'social_media_availability', label: 'Social Media Availability', type: 'input' }
      ]
    },
    {
      title: "Additional Information",
      icon: FileText,
      fields: [
        { key: 'cultural_considerations', label: 'Cultural Considerations', type: 'textarea' },
        { key: 'regulatory_requirements', label: 'Regulatory Requirements', type: 'textarea' },
        { key: 'stakeholder_preferences', label: 'Stakeholder Preferences', type: 'textarea' },
        { key: 'previous_names_considered', label: 'Previous Names Considered', type: 'textarea' },
        { key: 'naming_rationale', label: 'Naming Rationale', type: 'textarea' },
        { key: 'additional_notes', label: 'Additional Notes', type: 'textarea' }
      ]
    }
  ];

  return (
    <div className="min-h-screen bg-background py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Submit Name Request</h1>
          <p className="text-muted-foreground">
            Provide detailed information about your product to help reviewers make an informed decision about your proposed name.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {formSections.map((section, sectionIndex) => (
            <Card key={sectionIndex} className="shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <section.icon className="h-5 w-5" />
                  <span>{section.title}</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {section.fields.map((field) => (
                  <div key={field.key} className="space-y-2">
                    <Label htmlFor={field.key}>
                      {field.label}
                      {field.required && <span className="text-destructive ml-1">*</span>}
                    </Label>
                    {field.type === 'textarea' ? (
                      <Textarea
                        id={field.key}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        required={field.required}
                        rows={3}
                      />
                    ) : (
                      <Input
                        id={field.key}
                        value={formData[field.key as keyof typeof formData]}
                        onChange={(e) => handleInputChange(field.key, e.target.value)}
                        required={field.required}
                      />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          ))}

          <Card className="shadow-sm">
            <CardHeader>
              <CardTitle>Request Priority</CardTitle>
              <CardDescription>Select the priority level for this request</CardDescription>
            </CardHeader>
            <CardContent>
              <Select
                value={formData.priority_level}
                onValueChange={(value) => handleInputChange('priority_level', value)}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="low">Low Priority</SelectItem>
                  <SelectItem value="medium">Medium Priority</SelectItem>
                  <SelectItem value="high">High Priority</SelectItem>
                  <SelectItem value="urgent">Urgent</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          <div className="flex justify-end">
            <Button type="submit" disabled={loading} className="flex items-center space-x-2">
              <Send className="h-4 w-4" />
              <span>{loading ? "Submitting..." : "Submit Request"}</span>
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};