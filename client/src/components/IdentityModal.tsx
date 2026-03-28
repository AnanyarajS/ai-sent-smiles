import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@/lib/api";
import { useSession } from "@/context/SessionContext";
import type { Agent, Customer } from "@/data/emails";
import {
  Mail, Plus, X, Loader2, Shield, UserCircle,
  Building, Briefcase, CheckCircle
} from "lucide-react";

type Role = "agent" | "customer";
type Panel = "list" | "create";

const IdentityModal = () => {
  const { setSession } = useSession();
  const queryClient = useQueryClient();
  const [role, setRole] = useState<Role>("agent");
  const [panel, setPanel] = useState<Panel>("list");
  const [formData, setFormData] = useState({
    name: "", email: "", phone: "", company: "", department: "",
  });
  const [error, setError] = useState("");

  const { data: agents = [], isLoading: agentsLoading } = useQuery({
    queryKey: ["agents"],
    queryFn: api.getAgents,
  });

  const { data: customers = [], isLoading: customersLoading } = useQuery({
    queryKey: ["customers"],
    queryFn: api.getCustomers,
  });

  const createAgentMutation = useMutation({
    mutationFn: () =>
      api.createAgent({ name: formData.name, email: formData.email, department: formData.department || "General" }),
    onSuccess: (agent) => {
      queryClient.invalidateQueries({ queryKey: ["agents"] });
      setSession({ type: "agent", data: agent as Agent });
    },
    onError: (err: Error) => setError(err.message),
  });

  const createCustomerMutation = useMutation({
    mutationFn: () =>
      api.createCustomer({ name: formData.name, email: formData.email, phone: formData.phone, company: formData.company }),
    onSuccess: (customer) => {
      queryClient.invalidateQueries({ queryKey: ["customers"] });
      setSession({ type: "customer", data: customer as Customer });
    },
    onError: (err: Error) => setError(err.message),
  });

  const selectAgent = (agent: Agent) => setSession({ type: "agent", data: agent });
  const selectCustomer = (customer: Customer) => setSession({ type: "customer", data: customer });

  const handleCreate = () => {
    setError("");
    if (!formData.name.trim() || !formData.email.trim()) {
      setError("Name and email are required");
      return;
    }
    if (role === "agent") createAgentMutation.mutate();
    else createCustomerMutation.mutate();
  };

  const switchRole = (r: Role) => {
    setRole(r);
    setPanel("list");
    setError("");
    setFormData({ name: "", email: "", phone: "", company: "", department: "" });
  };

  const openCreate = () => {
    setPanel("create");
    setError("");
    setFormData({ name: "", email: "", phone: "", company: "", department: "" });
  };

  const isLoading = agentsLoading || customersLoading;
  const isPending = createAgentMutation.isPending || createCustomerMutation.isPending;
  const list = role === "agent" ? agents : customers;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-auto py-8">
      {/* Animated background */}
      <div className="absolute inset-0 bg-background">
        <div className="absolute inset-0 bg-gradient-to-br from-primary/10 via-transparent to-accent/10" />
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-accent/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.92, y: 24 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: "spring", damping: 22, stiffness: 200 }}
        className="relative w-full max-w-xl mx-4 bg-card border border-border rounded-2xl shadow-2xl overflow-hidden"
      >
        {/* Header */}
        <div className="px-8 pt-8 pb-6 border-b border-border">
          <div className="flex items-center gap-3 mb-5">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center shadow-lg shadow-primary/30">
              <Mail className="w-5 h-5 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-foreground">MailDesk</h1>
              <p className="text-xs text-muted-foreground">AI-Powered Support Platform</p>
            </div>
          </div>
          <p className="text-sm text-muted-foreground mb-4">
            Select your identity to continue
          </p>

          {/* Role tabs */}
          <div className="flex gap-2 p-1 bg-muted rounded-xl">
            {([
              { id: "agent" as Role, label: "Agent", icon: Shield },
              { id: "customer" as Role, label: "Customer", icon: UserCircle },
            ] as const).map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => switchRole(id)}
                className={`flex-1 flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg text-sm font-semibold transition-all ${
                  role === id
                    ? "bg-card text-foreground shadow-sm border border-border"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </div>
        </div>

        {/* Body */}
        <div className="p-8 min-h-[340px]">
          <AnimatePresence mode="wait">
            {panel === "list" ? (
              <motion.div
                key="list"
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 12 }}
                transition={{ duration: 0.18 }}
              >
                <div className="flex items-center justify-between mb-4">
                  <h2 className="text-sm font-semibold text-foreground">
                    {role === "agent" ? "Select an agent" : "Select a customer"}
                  </h2>
                  <button
                    onClick={openCreate}
                    className="flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg bg-primary/10 text-primary hover:bg-primary/20 transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Create new
                  </button>
                </div>

                {isLoading ? (
                  <div className="flex items-center justify-center h-40 text-muted-foreground gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span className="text-sm">Loading…</span>
                  </div>
                ) : list.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-40 text-muted-foreground gap-3">
                    {role === "agent" ? <Shield className="w-10 h-10 opacity-20" /> : <UserCircle className="w-10 h-10 opacity-20" />}
                    <p className="text-sm">No {role === "agent" ? "agents" : "customers"} yet.</p>
                    <button
                      onClick={openCreate}
                      className="text-sm font-semibold text-primary hover:underline"
                    >
                      Create the first one →
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-2 max-h-64 overflow-y-auto pr-0.5">
                    {list.map((person) => {
                      const p = person as any;
                      const isAgent = role === "agent";
                      const id = isAgent ? p.agentID : p.customerID;
                      const initials = p.name.split(" ").map((n: string) => n[0]).join("").slice(0, 2).toUpperCase();
                      return (
                        <motion.button
                          key={id}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => isAgent ? selectAgent(p as Agent) : selectCustomer(p as Customer)}
                          className="flex items-center gap-3 p-3 rounded-xl border border-border hover:border-primary/50 hover:bg-primary/5 transition-all text-left group"
                        >
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/20 to-accent/20 flex items-center justify-center text-xs font-bold text-foreground shrink-0">
                            {initials}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-semibold text-foreground truncate">{p.name}</p>
                            <p className="text-xs text-muted-foreground truncate flex items-center gap-1">
                              {isAgent
                                ? <><Briefcase className="w-3 h-3" /> {p.department}</>
                                : <><Building className="w-3 h-3" /> {p.company || p.email}</>
                              }
                            </p>
                          </div>
                          {isAgent && (
                            <div className={`w-2 h-2 rounded-full shrink-0 ${
                              p.status === "online" ? "bg-green-400" : p.status === "busy" ? "bg-amber-400" : "bg-muted-foreground/40"
                            }`} />
                          )}
                        </motion.button>
                      );
                    })}
                  </div>
                )}
              </motion.div>
            ) : (
              <motion.div
                key="create"
                initial={{ opacity: 0, x: 12 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -12 }}
                transition={{ duration: 0.18 }}
              >
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-sm font-semibold text-foreground">
                    New {role === "agent" ? "agent" : "customer"}
                  </h2>
                  <button
                    onClick={() => setPanel("list")}
                    className="p-1.5 rounded-lg hover:bg-muted transition-colors text-muted-foreground"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="space-y-3">
                  {[
                    { field: "name", label: "Full Name", placeholder: "Jane Smith", type: "text", required: true },
                    { field: "email", label: "Email", placeholder: "jane@example.com", type: "email", required: true },
                    ...(role === "agent"
                      ? [{ field: "department", label: "Department", placeholder: "Technical, Billing, Sales…", type: "text", required: false }]
                      : [
                          { field: "phone", label: "Phone", placeholder: "+1-555-0100", type: "text", required: false },
                          { field: "company", label: "Company", placeholder: "Acme Corp", type: "text", required: false },
                        ]
                    ),
                  ].map(({ field, label, placeholder, type, required }) => (
                    <div key={field}>
                      <label className="text-xs font-semibold text-muted-foreground block mb-1.5">
                        {label} {required && <span className="text-destructive">*</span>}
                      </label>
                      <input
                        type={type}
                        value={(formData as any)[field]}
                        onChange={(e) => setFormData((f) => ({ ...f, [field]: e.target.value }))}
                        placeholder={placeholder}
                        onKeyDown={(e) => e.key === "Enter" && handleCreate()}
                        className="w-full px-3 py-2.5 text-sm bg-background border border-border rounded-lg outline-none focus:border-primary focus:ring-2 focus:ring-primary/20 transition-all text-foreground placeholder:text-muted-foreground"
                      />
                    </div>
                  ))}

                  {error && (
                    <p className="text-xs text-destructive bg-destructive/10 border border-destructive/20 px-3 py-2 rounded-lg">
                      {error}
                    </p>
                  )}

                  <div className="flex gap-2 pt-1">
                    <button
                      onClick={() => setPanel("list")}
                      className="px-4 py-2.5 text-sm font-medium rounded-lg border border-border hover:bg-muted transition-colors text-muted-foreground"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleCreate}
                      disabled={isPending}
                      className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-primary text-primary-foreground hover:bg-primary/90 transition-colors disabled:opacity-50"
                    >
                      {isPending
                        ? <Loader2 className="w-4 h-4 animate-spin" />
                        : <CheckCircle className="w-4 h-4" />
                      }
                      Create & Enter
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
};

export default IdentityModal;
