import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "@/components/ui/table";
import { files } from "@/components/appshell/knowledge-shared";
import {
	FileIcon,
	FileTextIcon,
	FileCodeIcon,
	FileSpreadsheetIcon,
	FileTypeIcon,
} from "lucide-react";

const typeIcons = {
	pdf: <FileTextIcon />,
	doc: <FileTypeIcon />,
	fig: <FileIcon />,
	md: <FileCodeIcon />,
	sheet: <FileSpreadsheetIcon />,
};

export function FilesTable() {
	return (
		<div className="overflow-x-auto rounded-xl border">
			<Table>
				<TableHeader>
					<TableRow>
						<TableHead>Name</TableHead>
						<TableHead>Added By</TableHead>
						<TableHead>Size</TableHead>
						<TableHead>Added</TableHead>
					</TableRow>
				</TableHeader>
				<TableBody>
					{files.map((file) => (
						<TableRow key={file.name}>
							<TableCell>
								<span className="flex items-center gap-2 font-medium [&_svg]:size-4 [&_svg]:text-muted-foreground">
									{typeIcons[file.type] ?? <FileIcon />}
									{file.name}
								</span>
							</TableCell>
							<TableCell>
								<span className="flex items-center gap-2 text-muted-foreground">
									<Avatar className="size-5">
										<AvatarFallback className="text-[10px]">
											{file.addedBy.initial}
										</AvatarFallback>
									</Avatar>
									{file.addedBy.email}
								</span>
							</TableCell>
							<TableCell className="text-muted-foreground tabular-nums">
								{file.size}
							</TableCell>
							<TableCell className="text-muted-foreground">
								{file.added}
							</TableCell>
						</TableRow>
					))}
				</TableBody>
			</Table>
		</div>
	);
}
