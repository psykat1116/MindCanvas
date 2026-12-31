"use client";
import { cn } from "@/lib/utils";
import { useMediaQuery } from "usehooks-ts";
import { ElementRef, useEffect, useRef, useState } from "react";
import { useParams, usePathname } from "next/navigation";
import {
  House,
  PanelLeft,
  PanelLeftClose,
  PenLine,
  Plus,
  Search,
  Settings,
  Trash,
} from "lucide-react";

import Item from "@/components/main/Item";
import LogoMark from "@/components/LogoMark";
import PageRow from "@/components/main/PageRow";
import { useMovePage } from "@/hooks/useMovePage";
import { usePageActions } from "@/hooks/usePageActions";
import SidebarSection from "@/components/main/SidebarSection";
import { useTrash } from "@/hooks/useTrash";
import { useSearch } from "@/hooks/useSearch";
import { useSettings } from "@/hooks/useSettings";
import UserItem from "@/components/main/UserItem";
import DocumentList from "@/components/main/DocumentList";
import MainNavbar from "@/components/documents/MainNavbar";

const Navigation = () => {
  const { onOpen } = useSearch();
  const { onOpen: onOpenSettings } = useSettings();
  const { onOpen: onOpenTrash } = useTrash();
  const pathname = usePathname();
  const params = useParams();
  const isMobile = useMediaQuery("(max-width: 748px)");
  const isResizingRef = useRef(false);
  const sidebarRef = useRef<ElementRef<"aside">>(null);
  const navbarRef = useRef<ElementRef<"div">>(null);
  const [isReseting, setIsReseting] = useState(false);
  const [isCollapsed, setIsCollapsed] = useState(isMobile);
  const { pages, create, move, canMove } = usePageActions();
  const { draggedId, setDragged } = useMovePage();
  const favorites = pages?.filter((page) => page.isFavorite) ?? [];
  const canDropAtTop = !!draggedId && canMove(draggedId);

  useEffect(() => {
    if (isMobile) {
      collapse();
    } else {
      resetWidth();
    }
  }, [isMobile]);

  useEffect(() => {
    if (isMobile) {
      collapse();
    }
  }, [pathname, isMobile]);

  // Resize sidebar
  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement, MouseEvent>) => {
    e.preventDefault();
    e.stopPropagation();

    isResizingRef.current = true;
    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
  };

  // Handle mouse move
  const handleMouseMove = (e: MouseEvent) => {
    if (!isResizingRef.current) return;
    let newWidth = e.clientX;

    if (newWidth < 260) newWidth = 260;
    if (newWidth > 520) newWidth = 520;

    if (sidebarRef.current && navbarRef.current) {
      sidebarRef.current.style.width = `${newWidth}px`;
      navbarRef.current.style.setProperty("left", `${newWidth}px`);
      navbarRef.current.style.setProperty(
        "width",
        `calc(100% - ${newWidth}px)`
      );
    }
  };

  // Handle mouse up
  const handleMouseUp = () => {
    isResizingRef.current = false;
    document.removeEventListener("mousemove", handleMouseMove);
    document.removeEventListener("mouseup", handleMouseUp);
  };

  // Reset sidebar width
  const resetWidth = () => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(false);
      setIsReseting(true);
      sidebarRef.current.style.width = isMobile ? "100%" : "260px";
      navbarRef.current.style.setProperty("left", isMobile ? "100%" : "260px");
      navbarRef.current.style.setProperty(
        "width",
        isMobile ? "0" : "calc(100% - 260px)"
      );
      setTimeout(() => {
        setIsReseting(false);
      }, 300);
    }
  };

  // Collapse sidebar
  const collapse = () => {
    if (sidebarRef.current && navbarRef.current) {
      setIsCollapsed(true);
      setIsReseting(true);
      sidebarRef.current.style.width = "0";
      navbarRef.current.style.setProperty("left", "0");
      navbarRef.current.style.setProperty("width", "100%");
      setTimeout(() => {
        setIsReseting(false);
      }, 300);
    }
  };

  return (
    <>
      <aside
        ref={sidebarRef}
        className={cn(
          "group/sidebar print:hidden h-full shrink-0 bg-sidebar overflow-hidden relative flex w-60 flex-col z-99999",
          isReseting && "transition-all duration-300",
          isMobile && "w-0"
        )}
      >
        <div className="flex h-full min-w-60 flex-col p-2">
          <div className="flex h-10 shrink-0 items-center justify-between pl-2">
            <span className="flex items-center gap-2 text-[15px] font-semibold tracking-tight">
              <LogoMark className="h-5 w-5" />
              MindCanvas
            </span>
            <button
              type="button"
              aria-label="Close sidebar"
              title="Close sidebar"
              className="flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground outline-hidden transition hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:h-11 max-md:w-11"
              onClick={collapse}
            >
              <PanelLeftClose className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-2 space-y-px">
            <Item
              href="/documents"
              label="Home"
              icon={House}
              active={pathname === "/documents"}
              onClick={isMobile ? collapse : undefined}
            />
            <Item
              onClick={onOpen}
              label="Search"
              icon={Search}
              shortcut="Ctrl K"
            />
            <Item onClick={() => create()} label="New page" icon={PenLine} />
          </div>

          <div className="-mx-2 mt-4 min-h-0 flex-1 space-y-4 overflow-y-auto px-2 pb-4">
            {favorites.length > 0 && (
              <SidebarSection title="Favorites">
                <ul className="space-y-px">
                  {favorites.map((page) => (
                    <li key={page._id}>
                      <PageRow page={page} />
                    </li>
                  ))}
                </ul>
              </SidebarSection>
            )}
            <SidebarSection
              title="Pages"
              className={cn(
                canDropAtTop && "bg-ink/5 ring-1 ring-inset ring-ink/40"
              )}
              onDragOver={(e) => canDropAtTop && e.preventDefault()}
              onDrop={(e) => {
                if (!canDropAtTop) return;
                e.preventDefault();
                move(draggedId);
                setDragged(undefined);
              }}
              action={
                canDropAtTop ? (
                  <span className="pr-1 text-xs text-ink">
                    Drop for top level
                  </span>
                ) : (
                  <button
                    type="button"
                    aria-label="Add a page"
                    title="Add a page"
                    onClick={() => create()}
                    className="flex h-6 w-6 items-center justify-center rounded-sm text-muted-foreground outline-hidden hover:bg-foreground/10 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring max-md:h-9 max-md:w-9"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                )
              }
            >
              <DocumentList />
            </SidebarSection>
          </div>

          <div className="-mx-2 shrink-0 border-t px-2 pt-2">
            <Item onClick={onOpenSettings} label="Settings" icon={Settings} />
            <Item onClick={onOpenTrash} label="Trash" icon={Trash} />
            <div className="mt-1">
              <UserItem />
            </div>
          </div>
        </div>
        <div
          onMouseDown={handleMouseDown}
          onDoubleClick={resetWidth}
          title="Drag to resize, double-click to reset"
          className="opacity-0 group-hover/sidebar:opacity-100 transition cursor-ew-resize absolute h-full w-1 bg-foreground/10 right-0 top-0"
        />
      </aside>
      <div
        ref={navbarRef}
        className={cn(
          "absolute print:hidden top-0 z-99999 left-60 w-[calc(100%-240px)]",
          isReseting && "transition-all duration-300",
          isMobile && "left-0 w-full"
        )}
      >
        {!!params.documentId ? (
          <MainNavbar isCollapsed={isCollapsed} onResetWidth={resetWidth} />
        ) : (
          <nav className="pointer-events-none px-3 py-2 w-full *:pointer-events-auto">
            {isCollapsed && (
              <button
                type="button"
                aria-label="Open sidebar"
                title="Open sidebar"
                onClick={resetWidth}
                className="flex h-9 w-9 items-center justify-center rounded-md text-muted-foreground outline-hidden hover:bg-foreground/5 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
              >
                <PanelLeft className="h-4 w-4" />
              </button>
            )}
          </nav>
        )}
      </div>
    </>
  );
};

export default Navigation;
