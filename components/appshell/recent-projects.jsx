import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { recentProjects } from "@/components/appshell/overview-shared";
import { ChevronDownIcon, FolderIcon, SearchIcon } from "lucide-react";

export function RecentProjects() {
	return (
		<div className="flex flex-col gap-4 rounded-xl bg-card p-4 ring-1 ring-foreground/10">
			<div className="flex flex-wrap items-center justify-between gap-2">
				<span className="font-heading text-base font-medium">Recent Projects</span>
				<div className="flex items-center gap-2">
					<div className="relative">
						<SearchIcon className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
						<Input
							aria-label="Search projects"
							className="h-8 w-40 pl-8"
							placeholder="Search"
						/>
					</div>
					<Button className="gap-1.5" size="sm" variant="outline">
						Filters
						<ChevronDownIcon className="text-muted-foreground" />
					</Button>
				</div>
			</div>
			<div className="overflow-x-auto">
				<Table>
					<TableHeader>
						<TableRow>
							<TableHead>Project</TableHead>
							<TableHead>Assignee</TableHead>
							<TableHead>Due date</TableHead>
						</TableRow>
					</TableHeader>
					<TableBody>
						{recentProjects.map((project) => (
							<TableRow key={project.name}>
								<TableCell>
									<span className="flex items-center gap-2 font-medium">
										<FolderIcon className="size-4 text-muted-foreground" />
										{project.name}
									</span>
								</TableCell>
								<TableCell>
									<span className="flex items-center gap-2 text-muted-foreground">
										<Avatar className="size-5">
											<AvatarFallback className="text-[10px]">
												{project.assignee.charAt(0)}
											</AvatarFallback>
										</Avatar>
										{project.assignee}
									</span>
								</TableCell>
								<TableCell className="text-muted-foreground tabular-nums">
									{project.due}
								</TableCell>
							</TableRow>
						))}
					</TableBody>
				</Table>
			</div>
			<Button className="w-full" size="sm" variant="outline">
				View all projects
			</Button>
		</div>
	);
}
