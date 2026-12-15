"use client"

import * as React from "react"
import { TerminalSquareIcon } from "lucide-react"
import { getMe } from "@/lib/api/auth"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarHeader,
  SidebarRail,
} from "@/components/ui/sidebar"
import { NavMain } from "./NavMain"
import { NavUser } from "./NavUser"
import { SidebarBrand } from "./SidebarBrand"

const navMain = [
  {
    title: "Growth Improvement",
    icon: <TerminalSquareIcon />,
    items: [
      { title: "Weekly Goals", url: "/dashboard" },
      { title: "Daily View", url: "/daily-view" },
      { title: "Evaluation", url: "/evaluation" },
    ],
  },
]

export function AppSidebar(props: React.ComponentProps<typeof Sidebar>) {
  const [user, setUser] = React.useState({ name: "", email: "" })

  React.useEffect(() => {
    getMe()
      .then(({ customer }) => setUser(customer))
      .catch(() => undefined)
  }, [])

  return (
    <Sidebar collapsible="icon" {...props}>
      <SidebarHeader>
        <SidebarBrand />
      </SidebarHeader>
      <SidebarContent>
        <NavMain items={navMain} />
      </SidebarContent>
      <SidebarFooter>
        <NavUser user={user} />
      </SidebarFooter>
      <SidebarRail />
    </Sidebar>
  )
}
