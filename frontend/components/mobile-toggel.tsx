"use client";

import { Menu } from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { ReactNode } from "react";

interface MobileToggleProps {
  serverId?: string;
  navigationSidebar?: ReactNode;
  serverSidebar?: ReactNode;
}

export const MobileToggle: React.FC<MobileToggleProps> = ({ 
  serverId, 
  navigationSidebar,
  serverSidebar 
}) => {
  return (
    <Sheet>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="md:hidden">
          <Menu />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="p-0 flex gap-0">
        <div className="w-[72px]">
          {navigationSidebar}
        </div>
        {serverId && serverSidebar ? serverSidebar : null}
      </SheetContent>
    </Sheet>
  );
};
