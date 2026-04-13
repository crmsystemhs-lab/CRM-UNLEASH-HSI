import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { supabase } from "../../../../../lib/supabaseClient";
import { useEffect, useState } from "react";

type AgentRow = {
  name: string;
  emp_id: string;
  auth_id: string;
};

type Props = {
  id: string;
  caseId: string;
};

export default function AssignedAgent({ id, caseId }: Props) {
  const [assignedAgent, setAssignedAgent] = useState<AgentRow | null>(null);
  const [employees, setEmployees] = useState<AgentRow[]>([]);
  const [isAdmin, setIsAdmin] = useState(false);
  const [, setIsAssigned] = useState(false);
  const [, setIsNull] = useState(false);

  async function fetchIsAdmin() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
          console.log("No user logged in");
          return;
      }

      const userId = session.user.id;

      const { data: admin, error: agentError } = await supabase
          .from("admin_users")
          .select("id")
          .eq("id", userId)
          .maybeSingle();

        if (agentError) {
          console.error("Error fetching agent info", agentError);
        } else if (admin?.id === userId) {
          setIsAdmin(true);
        } else {
          setIsAdmin(false);
        }
  }

  useEffect(() => {
      if (caseId) {
          fetchIsAdmin();
      }
  }, [caseId]);

  async function fetchCaseAssigned() {
      const { data: { session } } = await supabase.auth.getSession();

      if (!session?.user) {
          console.log("No user logged in");
          return;
      }

      const userId = session.user.id;

      const { data: empData, error: empError } = await supabase
        .from("cases")
        .select("assigned_to")
        .eq("case_id", caseId)
        .single();

      if (empError) {
        console.error("Error fetching case assignment", empError);
        return;
      }

      if(empData?.assigned_to == null)
      {
        setIsNull(true);
      }

      if (empData?.assigned_to) {
        const { data: agent, error: agentError } = await supabase
          .from("employee")
          .select("auth_id")
          .eq("emp_id", empData.assigned_to)
          .single();

        if (agentError) {
          console.error("Error fetching agent info", agentError);
        } else if (agent?.auth_id === userId) {
          setIsAssigned(true);
        } else {
          setIsAssigned(false);
        }
      } else {
        setIsAssigned(false);
      }
  }

  useEffect(() => {
      if (caseId) {
          fetchCaseAssigned();
      }
  }, [caseId]);

  useEffect(() => {
    const fetchAssigned = async () => {
      const { data, error } = await supabase
        .from("employee")
        .select("name, emp_id, auth_id")
        .eq("emp_id", id)
        .single();

      if (!error) setAssignedAgent(data);
    };

    fetchAssigned();
  }, [id]);

  useEffect(() => {
    const fetchEmployees = async () => {
      const { data, error } = await supabase
        .from("employee")
        .select("name, emp_id, auth_id");

      if (!error) setEmployees(data || []);
    };

    fetchEmployees();
  }, []);

  const handleChange = async (newEmpId: string) => {
    const newAgent = employees.find((e) => e.emp_id === newEmpId);
    if (newAgent) setAssignedAgent(newAgent);

    const { error } = await supabase
      .from("cases")
      .update({ assigned_to: newEmpId })
      .eq("case_id", caseId);

    if (error) {
      console.error("Failed to update assigned_to:", error);
    }
  };

  const [sessionUserId, setSessionUserId] = useState<string | null>(null);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) {
        setSessionUserId(session.user.id);
      }
    };

    getSession();
  }, []);

  return (
    <div>
        {isAdmin ? (
            <Select
              value={assignedAgent?.emp_id || "Unassigned"}
              onValueChange={handleChange}
            >
              <SelectTrigger className="w-full max-w-48">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  {/* current assigned */}
                  <SelectItem value={assignedAgent?.emp_id || "Unassigned"}>
                    {assignedAgent?.name || "Unassigned"}
                  </SelectItem>

                  {/* other employees */}
                  {employees
                    .filter((emp) => emp.emp_id !== assignedAgent?.emp_id)
                    .map((emp) => (
                      <SelectItem key={emp.emp_id} value={emp.emp_id}>
                        {emp.name}
                      </SelectItem>
                    ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          ):(
            <Select value={assignedAgent?.emp_id || "Unassigned"} onValueChange={handleChange}>
              <SelectTrigger className="w-full max-w-48">
                <SelectValue placeholder="Unassigned" />
              </SelectTrigger>

              <SelectContent>
                <SelectGroup>
                  {/* current assigned */}
                  <SelectItem value={assignedAgent?.emp_id || "Unassigned"}>
                    {assignedAgent?.name || "Unassigned"}
                  </SelectItem>

                  {employees
                    .filter((emp) => emp.emp_id !== assignedAgent?.emp_id && emp.auth_id === sessionUserId)
                    .map((emp) => (
                      <SelectItem key={emp.emp_id} value={emp.emp_id}>
                        {emp.name} (Me)
                      </SelectItem>
                  ))}
                </SelectGroup>
              </SelectContent>
            </Select>
          )
        }
    </div>
  );
}

