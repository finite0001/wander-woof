import { useState } from "react";
import { format } from "date-fns";
import { 
  Dog, 
  Cat, 
  Filter, 
  SortAsc,
  Calendar,
  MapPin,
  Clock,
  ChevronDown,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  MockSubmission,
  SubmissionStatus,
  getDaysUntilTravel,
  getUrgencyLevel,
} from "@/data/mockSubmissions";

interface DashboardSidebarProps {
  submissions: MockSubmission[];
  selectedId: string | null;
  onSelect: (id: string) => void;
}

type FilterStatus = "all" | SubmissionStatus;
type SortOption = "newest" | "travel_date" | "country";

const statusConfig: Record<SubmissionStatus, { label: string; variant: "default" | "secondary" | "outline" }> = {
  new: { label: "New", variant: "default" },
  in_review: { label: "In Review", variant: "secondary" },
  completed: { label: "Completed", variant: "outline" },
};

export function DashboardSidebar({ submissions, selectedId, onSelect }: DashboardSidebarProps) {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [sort, setSort] = useState<SortOption>("newest");

  // Filter submissions
  const filteredSubmissions = submissions.filter((sub) => {
    if (filter === "all") return true;
    return sub.status === filter;
  });

  // Sort submissions
  const sortedSubmissions = [...filteredSubmissions].sort((a, b) => {
    switch (sort) {
      case "newest":
        return b.submissionDate.getTime() - a.submissionDate.getTime();
      case "travel_date":
        return a.travelDate.getTime() - b.travelDate.getTime();
      case "country":
        return a.destinationCountry.localeCompare(b.destinationCountry);
      default:
        return 0;
    }
  });

  const counts = {
    all: submissions.length,
    new: submissions.filter((s) => s.status === "new").length,
    in_review: submissions.filter((s) => s.status === "in_review").length,
    completed: submissions.filter((s) => s.status === "completed").length,
  };

  return (
    <div className="w-80 border-r bg-card flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b">
        <h2 className="font-semibold text-foreground mb-3">Submissions</h2>
        
        {/* Filter and Sort Controls */}
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 justify-between">
                <span className="flex items-center gap-2">
                  <Filter className="h-3.5 w-3.5" />
                  {filter === "all" ? "All" : statusConfig[filter].label}
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="start" className="w-48">
              <DropdownMenuLabel>Filter by Status</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setFilter("all")}>
                All ({counts.all})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("new")}>
                New ({counts.new})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("in_review")}>
                In Review ({counts.in_review})
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setFilter("completed")}>
                Completed ({counts.completed})
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" size="sm" className="flex-1 justify-between">
                <span className="flex items-center gap-2">
                  <SortAsc className="h-3.5 w-3.5" />
                  Sort
                </span>
                <ChevronDown className="h-3.5 w-3.5" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuLabel>Sort by</DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={() => setSort("newest")}>
                Newest First
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSort("travel_date")}>
                Travel Date
              </DropdownMenuItem>
              <DropdownMenuItem onClick={() => setSort("country")}>
                Country
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      {/* Submissions List */}
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sortedSubmissions.map((submission) => {
            const urgency = getUrgencyLevel(submission.travelDate);
            const daysUntil = getDaysUntilTravel(submission.travelDate);
            const isSelected = selectedId === submission.id;
            const PetIcon = submission.petSpecies === "Dog" ? Dog : Cat;

            return (
              <button
                key={submission.id}
                onClick={() => onSelect(submission.id)}
                className={cn(
                  "w-full p-3 rounded-lg text-left transition-all",
                  "hover:bg-accent/50",
                  isSelected && "bg-accent ring-1 ring-primary/20",
                  urgency === "critical" && !isSelected && "bg-red-50 dark:bg-red-900/10 hover:bg-red-100 dark:hover:bg-red-900/20",
                  urgency === "urgent" && !isSelected && "bg-amber-50 dark:bg-amber-900/10 hover:bg-amber-100 dark:hover:bg-amber-900/20"
                )}
              >
                <div className="flex items-start gap-3">
                  {/* Pet Icon */}
                  <div className={cn(
                    "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
                    urgency === "critical" ? "bg-red-100 dark:bg-red-900/30" :
                    urgency === "urgent" ? "bg-amber-100 dark:bg-amber-900/30" :
                    "bg-primary/10"
                  )}>
                    <PetIcon className={cn(
                      "h-5 w-5",
                      urgency === "critical" ? "text-red-600" :
                      urgency === "urgent" ? "text-amber-600" :
                      "text-primary"
                    )} />
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-medium text-foreground truncate">
                        {submission.petName}
                      </span>
                      <Badge variant={statusConfig[submission.status].variant} className="text-xs flex-shrink-0">
                        {statusConfig[submission.status].label}
                      </Badge>
                    </div>

                    <p className="text-sm text-muted-foreground truncate mb-2">
                      {submission.ownerName}
                    </p>

                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <MapPin className="h-3 w-3" />
                        {submission.destinationCountry}
                      </span>
                      <span className={cn(
                        "flex items-center gap-1",
                        urgency === "critical" && "text-red-600 font-medium",
                        urgency === "urgent" && "text-amber-600 font-medium"
                      )}>
                        <Calendar className="h-3 w-3" />
                        {daysUntil}d
                      </span>
                    </div>
                  </div>
                </div>

                {/* Urgency Warning */}
                {urgency !== "normal" && (
                  <div className={cn(
                    "mt-2 px-2 py-1 rounded text-xs font-medium flex items-center gap-1",
                    urgency === "critical" && "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
                    urgency === "urgent" && "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
                  )}>
                    <Clock className="h-3 w-3" />
                    {urgency === "critical" ? "Critical - Travel in " + daysUntil + " days" : "Urgent - Travel in " + daysUntil + " days"}
                  </div>
                )}
              </button>
            );
          })}

          {sortedSubmissions.length === 0 && (
            <div className="p-8 text-center text-muted-foreground">
              <p className="text-sm">No submissions found</p>
            </div>
          )}
        </div>
      </ScrollArea>

      {/* Footer Stats */}
      <div className="p-4 border-t bg-muted/30">
        <div className="grid grid-cols-3 gap-2 text-center">
          <div>
            <div className="text-lg font-bold text-foreground">{counts.new}</div>
            <div className="text-xs text-muted-foreground">New</div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{counts.in_review}</div>
            <div className="text-xs text-muted-foreground">In Review</div>
          </div>
          <div>
            <div className="text-lg font-bold text-foreground">{counts.completed}</div>
            <div className="text-xs text-muted-foreground">Done</div>
          </div>
        </div>
      </div>
    </div>
  );
}
