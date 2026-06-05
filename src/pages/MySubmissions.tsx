import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/hooks/useAuth';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { EmptyState } from '@/components/ui/empty-state';
import { Loader2, PawPrint, Plane, Calendar, Clock, Plus, Eye } from 'lucide-react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';

interface SubmissionRow {
  id: string;
  pet_name: string;
  pet_species: string;
  destination_country: string;
  travel_date: string;
  status: 'new' | 'in_review' | 'completed';
  created_at: string;
}

const statusConfig: Record<string, { label: string; variant: 'secondary' | 'default' | 'outline' | 'destructive'; color: string }> = {
  new: { label: 'Submitted', variant: 'secondary', color: 'bg-blue-500' },
  in_review: { label: 'In Review', variant: 'default', color: 'bg-yellow-500' },
  completed: { label: 'Completed', variant: 'outline', color: 'bg-green-500' },
};

export default function MySubmissions() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [submissions, setSubmissions] = useState<SubmissionRow[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchSubmissions();
    }
  }, [user]);

  const fetchSubmissions = async () => {
    setIsLoading(true);
    setError(null);
    const { data, error } = await supabase
      .from('submissions')
      .select('id, pet_name, pet_species, destination_country, travel_date, status, created_at')
      .eq('owner_user_id', user?.id)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Failed to load submissions:', error);
      setError("We couldn't load your applications. Please try again.");
    } else {
      setSubmissions((data ?? []) as SubmissionRow[]);
    }
    setIsLoading(false);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      
      <main className="flex-1 container mx-auto px-4 py-8 mt-16">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Submissions</h1>
              <p className="text-muted-foreground mt-1">
                Track your pet travel certification applications
              </p>
            </div>
            <Button asChild>
              <Link to="/intake">
                <Plus className="mr-2 h-4 w-4" />
                New Application
              </Link>
            </Button>
          </div>

          {/* Content */}
          {isLoading ? (
            <div className="flex items-center justify-center py-16">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : error ? (
            <EmptyState
              icon={PawPrint}
              title="Couldn't load your submissions"
              description={error}
              action={{
                label: 'Retry',
                onClick: () => fetchSubmissions(),
              }}
            />
          ) : submissions.length === 0 ? (
            <EmptyState
              icon={PawPrint}
              title="No submissions yet"
              description="Start your first pet travel certification application to see it here."
              action={{
                label: 'Start Application',
                onClick: () => navigate('/intake'),
              }}
            />
          ) : (
            <div className="space-y-4">
              {submissions.map((submission) => {
                const status = statusConfig[submission.status];
                const travelDate = new Date(submission.travel_date);
                const daysUntilTravel = Math.ceil((travelDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24));
                
                return (
                  <Card key={submission.id} className="hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-4">
                        {/* Pet info */}
                        <div className="flex items-center gap-3 flex-1">
                          <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
                            <PawPrint className="h-6 w-6 text-primary" />
                          </div>
                          <div>
                            <h3 className="font-semibold text-foreground">{submission.pet_name}</h3>
                            <p className="text-sm text-muted-foreground capitalize">{submission.pet_species}</p>
                          </div>
                        </div>
                        
                        {/* Travel info */}
                        <div className="flex items-center gap-6 text-sm">
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Plane className="h-4 w-4" />
                            <span>{submission.destination_country}</span>
                          </div>
                          <div className="flex items-center gap-2 text-muted-foreground">
                            <Calendar className="h-4 w-4" />
                            <span>{format(travelDate, 'MMM d, yyyy')}</span>
                          </div>
                          {daysUntilTravel > 0 && daysUntilTravel <= 30 && (
                            <div className="flex items-center gap-1 text-orange-600">
                              <Clock className="h-4 w-4" />
                              <span className="font-medium">{daysUntilTravel}d</span>
                            </div>
                          )}
                        </div>
                        
                        {/* Status and actions */}
                        <div className="flex items-center gap-3">
                          <Badge variant={status.variant}>{status.label}</Badge>
                          <Button variant="ghost" size="sm" asChild>
                            <Link to={`/results?id=${submission.id}`}>
                              <Eye className="h-4 w-4 mr-1" />
                              View
                            </Link>
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </main>
      
      <Footer />
    </div>
  );
}
