import React from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { FileText, Search, ClipboardList, ArrowRight, Users, CheckCircle } from 'lucide-react';

const Index = () => {
  const features = [
    {
      icon: FileText,
      title: "Submit Name Requests",
      description: "Submit detailed product information and proposed names for review",
      link: "/submit",
      color: "text-blue-600"
    },
    {
      icon: ClipboardList,
      title: "Review & Approve",
      description: "Evaluate name requests and provide feedback to submitters",
      link: "/review",
      color: "text-green-600"
    },
    {
      icon: Search,
      title: "Search Approved Names",
      description: "Browse and search the database of approved product names",
      link: "/search",
      color: "text-purple-600"
    }
  ];

  const stats = [
    { label: "Name Requests", value: "150+", icon: FileText },
    { label: "Approved Names", value: "89", icon: CheckCircle },
    { label: "Active Reviewers", value: "12", icon: Users }
  ];

  return (
    <div className="min-h-screen bg-background">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-primary/5 to-accent/5 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="mb-8">
            <div className="inline-flex items-center justify-center h-16 w-16 bg-primary rounded-xl mb-6">
              <span className="text-2xl font-bold text-primary-foreground">CN</span>
            </div>
            <h1 className="text-5xl font-bold text-foreground mb-6">
              Cognizant Names
            </h1>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto mb-8">
              Streamline your product naming process with our comprehensive approval workflow. 
              Submit, review, and discover approved product names all in one place.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button asChild size="lg" className="text-lg px-8">
                <Link to="/submit">
                  Submit New Request
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="text-lg px-8">
                <Link to="/search">
                  Browse Approved Names
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="py-16 bg-card">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {stats.map((stat, index) => {
              const Icon = stat.icon;
              return (
                <div key={index} className="text-center">
                  <div className="inline-flex items-center justify-center h-12 w-12 bg-primary/10 rounded-lg mb-4">
                    <Icon className="h-6 w-6 text-primary" />
                  </div>
                  <div className="text-3xl font-bold text-foreground mb-2">{stat.value}</div>
                  <div className="text-muted-foreground">{stat.label}</div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Everything You Need for Name Approval
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Our platform provides all the tools necessary for an efficient and organized 
              product naming workflow.
            </p>
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow duration-300">
                  <CardHeader className="text-center">
                    <div className={`inline-flex items-center justify-center h-12 w-12 rounded-lg mb-4 ${feature.color} bg-current bg-opacity-10`}>
                      <Icon className={`h-6 w-6 ${feature.color}`} />
                    </div>
                    <CardTitle className="text-xl mb-2">{feature.title}</CardTitle>
                    <CardDescription className="text-base">
                      {feature.description}
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="text-center">
                    <Button asChild variant="outline" className="w-full">
                      <Link to={feature.link}>
                        Get Started
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </Link>
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="bg-primary py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-primary-foreground mb-4">
            Ready to streamline your naming process?
          </h2>
          <p className="text-xl text-primary-foreground/90 mb-8">
            Join your colleagues in creating better product names through structured collaboration.
          </p>
          <Button asChild variant="secondary" size="lg" className="text-lg px-8">
            <Link to="/submit">
              Submit Your First Request
              <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
        </div>
      </div>
    </div>
  );
};

export default Index;
