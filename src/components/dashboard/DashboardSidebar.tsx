import { useState, useMemo } from "react";
import { format } from "date-fns";
import { motion, AnimatePresence } from "framer-motion";
import { 
  Dog, 
  Cat, 
  Filter, 
  SortAsc,
  Calendar,
  MapPin,
  Clock,
  ChevronDown,
  Menu,
  X,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import {
  DashboardSubmission,
  SubmissionStatus,
  getDaysUntilTravel,
  getUrgencyLevel,
} from "@/utils/submissionHelpers";
import { NoSubmissionsEmpty } from "@/components/ui/empty-state";

interface DashboardSidebarProps {
  submissions: DashboardSubmission[];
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

// Submission card component for reuse
function SubmissionCard({ 
  submission, 
  isSelected, 
  onSelect,
  onMobileSelect,
}: { 
  submission: DashboardSubmission; 
  isSelected: boolean; 
  onSelect: (id: string) => void;
  onMobileSelect?: () => void;
}) {
  const urgency = getUrgencyLevel(submission.travelDate);
  const daysUntil = getDaysUntilTravel(submission.travelDate);
  const PetIcon = submission.petSpecies === "Dog" ? Dog : Cat;

  const handleClick = () => {
    onSelect(submission.id);
    onMobileSelect?.();
  };

  return (
    <button
      onClick={handleClick}
      aria-pressed={isSelected}
      aria-label={`${submission.petName} - ${submission.ownerName}, traveling to ${submission.destinationCountry} in ${daysUntil} days`}
      className={cn(
        "w-full p-3 rounded-lg text-left transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2",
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
          )} aria-hidden="true" />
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
              <MapPin className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Destination:</span>
              {submission.destinationCountry}
            </span>
            <span className={cn(
              "flex items-center gap-1",
              urgency === "critical" && "text-red-600 font-medium",
              urgency === "urgent" && "text-amber-600 font-medium"
            )}>
              <Calendar className="h-3 w-3" aria-hidden="true" />
              <span className="sr-only">Days until travel:</span>
              {daysUntil}d
            </span>
          </div>
        </div>
      </div>

      {/* Urgency Warning */}
      {urgency !== "normal" && (
        <div 
          className={cn(
            "mt-2 px-2 py-1 rounded text-xs font-medium flex items-center gap-1",
            urgency === "critical" && "bg-red-100 dark:bg-red-900/30 text-red-700 dark:text-red-400",
            urgency === "urgent" && "bg-amber-100 dark:bg-amber-900/30 text-amber-700 dark:text-amber-400"
          )}
          role="alert"
        >
          <Clock className="h-3 w-3" aria-hidden="true" />
          {urgency === "critical" ? "Critical - Travel in " + daysUntil + " days" : "Urgent - Travel in " + daysUntil + " days"}
        </div>
      )}
    </button>
  );
}

// Sidebar content component for reuse
function SidebarContent({ 
  submissions, 
  selectedId, 
  onSelect,
  onMobileSelect,
}: DashboardSidebarProps & { onMobileSelect?: () => void }) {
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [sort, setSort] = useState<SortOption>("newest");
  const [searchQuery, setSearchQuery] = useState("");

  // Search and filter submissions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      // Status filter
      if (filter !== "all" && sub.status !== filter) return false;
      
      // Search filter
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase();
        const searchableFields = [
          sub.petName,
          sub.ownerName,
          sub.ownerEmail,
          sub.destinationCountry,
          sub.petBreed,
          sub.petSpecies,
          sub.microchipNumber,
        ].map(f => f?.toLowerCase() || "");
        
        return searchableFields.some(field => field.includes(query));
      }
      
      return true;
    });
  }, [submissions, filter, searchQuery]);

  // Sort submissions
  const sortedSubmissions = useMemo(() => {
    return [...filteredSubmissions].sort((a, b) => {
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
  }, [filteredSubmissions, sort]);

  const counts = {
    all: submissions.length,
    new: submissions.filter((s) => s.status === "new").length,
    in_review: submissions.filter((s) => s.status === "in_review").length,
    completed: submissions.filter((s) => s.status === "completed").length,
  };

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b space-y-3">
        <h2 className="font-semibold text-foreground" id="sidebar-title">Submissions</h2>
        
        {/* Search Input */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            type="search"
            placeholder="Search pet, owner, country..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 h-9"
          />
          {searchQuery && (
            <Button aria-label="Clear search"
              variant="ghost"
              size="sm"
              className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7 p-0"
              onClick={() => setSearchQuery("")}
            >
              <X className="h-3.5 w-3.5" />
            </Button>
          )}
        </div>
        
        {/* Filter and Sort Controls */}
        <div className="flex gap-2">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 justify-between"
                aria-label={`Filter by status: ${filter === "all" ? "All" : statusConfig[filter].label}`}
              >
                <span className="flex items-center gap-2">
                  <Filter className="h-3.5 w-3.5" aria-hidden="true" />
                  {filter === "all" ? "All" : statusConfig[filter].label}
                </span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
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
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 justify-between"
                aria-label="Sort submissions"
              >
                <span className="flex items-center gap-2">
                  <SortAsc className="h-3.5 w-3.5" aria-hidden="true" />
                  Sort
                </span>
                <ChevronDown className="h-3.5 w-3.5" aria-hidden="true" />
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
        <nav className="p-2 space-y-1" aria-labelledby="sidebar-title" role="list">
          {sortedSubmissions.map((submission) => (
            <SubmissionCard
              key={submission.id}
              submission={submission}
              isSelected={selectedId === submission.id}
              onSelect={onSelect}
              onMobileSelect={onMobileSelect}
            />
          ))}

          {sortedSubmissions.length === 0 && (
            <div className="p-4 text-center text-muted-foreground">
              {searchQuery ? (
                <div className="space-y-2">
                  <Search className="h-8 w-8 mx-auto opacity-50" />
                  <p className="text-sm">No results for "{searchQuery}"</p>
                  <Button variant="link" size="sm" onClick={() => setSearchQuery("")}>
                    Clear search
                  </Button>
                </div>
              ) : (
                <NoSubmissionsEmpty />
              )}
            </div>
          )}
        </nav>
      </ScrollArea>

      {/* Footer Stats */}
      <div className="p-4 border-t bg-muted/30">
        <div className="grid grid-cols-3 gap-2 text-center" role="group" aria-label="Submission statistics">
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

export function DashboardSidebar({ submissions, selectedId, onSelect }: DashboardSidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      {/* Desktop Sidebar */}
      <aside 
        className="hidden lg:flex w-80 border-r bg-card flex-col h-full"
        aria-label="Submissions sidebar"
      >
        <SidebarContent 
          submissions={submissions} 
          selectedId={selectedId} 
          onSelect={onSelect} 
        />
      </aside>

      {/* Mobile Sheet Trigger */}
      <div className="lg:hidden fixed bottom-4 left-4 z-50">
        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
          <SheetTrigger asChild>
            <Button 
              size="lg" 
              className="rounded-full shadow-lg h-14 w-14"
              aria-label="Open submissions menu"
            >
              <Menu className="h-6 w-6" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-[320px] p-0">
            <SheetHeader className="sr-only">
              <SheetTitle>Submissions</SheetTitle>
            </SheetHeader>
            <SidebarContent 
              submissions={submissions} 
              selectedId={selectedId} 
              onSelect={onSelect}
              onMobileSelect={() => setMobileOpen(false)}
            />
          </SheetContent>
        </Sheet>
      </div>

      {/* Mobile selected indicator */}
      <AnimatePresence>
        {selectedId && !mobileOpen && (
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="lg:hidden fixed bottom-4 right-4 z-40"
          >
            <Badge variant="secondary" className="shadow-lg py-2 px-3">
              {submissions.find(s => s.id === selectedId)?.petName || "Selected"}
            </Badge>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
