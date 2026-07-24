import { createFileRoute } from "@tanstack/react-router";
import { AppShell, PageHeader, GlassCard } from "@/components/AppShell";
import { motion } from "framer-motion";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, Shield, Activity, FileText, Server, Cpu, HardDrive, Wifi } from "lucide-react";
import { useCrimeSphereQuery } from "@/lib/crimesphere-api";

export const Route = createFileRoute("/admin")({
  head: () => ({ meta: [{ title: "Administration" }] }),
  component: () => (
    <AppShell>
      <Admin />
    </AppShell>
  ),
});

const users = [
  { name: "Insp. Karthik R.", role: "Investigator", dept: "Crime Branch · BLR", status: "online" },
  { name: "DCP M. Suresh", role: "Supervisor", dept: "South Zone", status: "online" },
  { name: "ASI Lakshmi P.", role: "Analyst", dept: "Intel Wing", status: "idle" },
  { name: "Insp. Ravi K.", role: "Investigator", dept: "Cyber Crime · MYS", status: "online" },
  { name: "IG D. Naik", role: "Admin", dept: "Hqtrs · Bengaluru", status: "offline" },
];

const audit = [
  ["08:42:17", "Insp. Karthik R.", "Opened FIR/2025/BLR/0421", "view"],
  ["08:38:02", "ASI Lakshmi P.", "Exported offender dossier OFF-1042", "export"],
  ["08:31:55", "DCP M. Suresh", "Approved surveillance request", "approve"],
  ["08:14:09", "Insp. Ravi K.", "Queried network for +91-98456-…", "query"],
  ["07:58:30", "System", "Model v4.2 re-trained · backtest 4.2% MAE", "system"],
];

const FALLBACK_ADMIN = {
  users: users.map((user) => ({
    name: user.name,
    role: user.role,
    department: user.dept,
    status: user.status,
    email: `${user.name.toLowerCase().replace(/[^a-z]+/g, ".")}@crimesphere.ai`,
    password_preview: "Available in backend seed summary",
  })),
  roles: [
    { name: "Admin", summary: "Full access · 4 users" },
    { name: "Supervisor", summary: "Approve & review · 18 users" },
    { name: "Investigator", summary: "Case workspace · 142 users" },
    { name: "Analyst", summary: "Read + analytics · 67 users" },
    { name: "Auditor", summary: "Read-only · 9 users" },
  ],
  audit_logs: audit.map(([time, actor, action, status]) => ({
    timestamp: time,
    actor_email: actor,
    action,
    status,
    target: "CrimeSphere",
  })),
  system_health: { cpu_load: "32%", storage: "68%", uptime: "99.98%", latency: "42 ms" },
};

function Admin() {
  const [pendingInvites, setPendingInvites] = useState<
    Array<{ name: string; role: string; department: string; status: string; email: string }>
  >([]);
  const { data } = useCrimeSphereQuery(["admin-overview"], "/admin/overview", FALLBACK_ADMIN);
  const displayedUsers = [...pendingInvites, ...data.users];

  return (
    <>
      <PageHeader
        title="Administration"
        subtitle="Users, roles, audit, governance and system health."
      />

      <div className="grid lg:grid-cols-4 gap-3 mb-4">
        {(
          [
            { k: "CPU load", v: data.system_health.cpu_load, Icon: Cpu },
            { k: "Storage", v: data.system_health.storage, Icon: HardDrive },
            { k: "Uptime", v: data.system_health.uptime, Icon: Server },
            { k: "Latency", v: data.system_health.latency, Icon: Wifi },
          ] as const
        ).map(({ k, v, Icon }, i) => (
          <motion.div
            key={k}
            initial={{ y: 12, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: i * 0.05 }}
            className="glass rounded-xl p-4 flex items-center gap-3"
          >
            <div className="w-10 h-10 rounded-lg bg-primary/15 grid place-items-center">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <div>
              <div className="text-[10px] uppercase text-muted-foreground">{k}</div>
              <div className="text-lg font-semibold">{v}</div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid lg:grid-cols-3 gap-4 mb-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-primary" />
              <div className="text-sm font-medium">User Management</div>
            </div>
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setPendingInvites((items) => [
                  {
                    name: `Pending Analyst ${items.length + 1}`,
                    role: "Analyst",
                    department: "Intel Wing",
                    status: "pending",
                    email: `pending.analyst.${items.length + 1}@crimesphere.ai`,
                  },
                  ...items,
                ])
              }
              className="bg-white/5 border-white/10"
            >
              + Invite
            </Button>
          </div>
          <table className="w-full text-xs">
            <thead className="text-muted-foreground border-b border-white/10">
              <tr>
                <th className="text-left py-2 pr-3">Name</th>
                <th className="text-left py-2 pr-3">Role</th>
                <th className="text-left py-2 pr-3">Department</th>
                <th className="text-left py-2 pr-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {displayedUsers.map((u, i) => (
                <motion.tr
                  key={u.email ?? u.name}
                  initial={{ x: 8, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: i * 0.05 }}
                  className="border-b border-white/5 hover:bg-white/5"
                >
                  <td className="py-2 pr-3 font-medium">{u.name}</td>
                  <td className="py-2 pr-3">
                    <Badge variant="outline" className="text-[10px] border-primary/40 text-primary">
                      {u.role}
                    </Badge>
                  </td>
                  <td className="py-2 pr-3 text-muted-foreground">{u.department}</td>
                  <td className="py-2 pr-3">
                    <span className="inline-flex items-center gap-1.5 text-[10px]">
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${u.status === "online" ? "bg-success" : u.status === "idle" ? "bg-warning" : "bg-muted-foreground"}`}
                      />
                      {u.status}
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
          </table>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <Shield className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">Role Management</div>
          </div>
          {data.roles.map((role, i) => (
            <motion.div
              key={role.name}
              initial={{ x: 8, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: i * 0.06 }}
              className="flex items-center justify-between p-2.5 rounded-md bg-white/5 mb-1.5"
            >
              <div>
                <div className="text-xs font-medium">{role.name}</div>
                <div className="text-[10px] text-muted-foreground">{role.summary}</div>
              </div>
              <Badge variant="outline" className="text-[10px]">
                edit
              </Badge>
            </motion.div>
          ))}
        </GlassCard>
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <GlassCard className="lg:col-span-2">
          <div className="flex items-center gap-2 mb-3">
            <FileText className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">Audit Log</div>
          </div>
          <div className="space-y-1.5 font-mono text-[11px]">
            {data.audit_logs.map((entry, i) => (
              <motion.div
                key={`${entry.timestamp}-${i}`}
                initial={{ x: 8, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: i * 0.05 }}
                className="flex items-center gap-3 p-2 rounded-md bg-white/5"
              >
                <span className="text-muted-foreground">{entry.timestamp}</span>
                <span className="text-primary">{entry.actor_email}</span>
                <span className="flex-1 truncate">{entry.action}</span>
                <Badge variant="outline" className="text-[9px] uppercase">
                  {entry.status}
                </Badge>
              </motion.div>
            ))}
          </div>
        </GlassCard>

        <GlassCard>
          <div className="flex items-center gap-2 mb-3">
            <Activity className="w-4 h-4 text-primary" />
            <div className="text-sm font-medium">Governance Reports</div>
          </div>
          {[
            ["Monthly compliance", "Jun 2025"],
            ["Bias audit", "Q2 2025"],
            ["Access review", "May 2025"],
            ["Data retention", "FY 2025"],
            ["Incident response", "Q2 2025"],
          ].map(([k, v], i) => (
            <motion.div
              key={k}
              initial={{ y: 6, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: i * 0.05 }}
              className="flex items-center justify-between p-2.5 rounded-md bg-white/5 hover:bg-white/10 mb-1.5 cursor-pointer"
            >
              <div>
                <div className="text-xs">{k}</div>
                <div className="text-[10px] text-muted-foreground">{v}</div>
              </div>
              <Badge variant="outline" className="text-[10px] border-success/40 text-success">
                ready
              </Badge>
            </motion.div>
          ))}
        </GlassCard>
      </div>
    </>
  );
}
