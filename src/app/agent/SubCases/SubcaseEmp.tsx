import { useEffect, useState } from "react";
import { supabase } from "../../../lib/supabaseClient";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type SubEmpRow = {
  name: string;
  subcase_emp_id: string;
  auth_id: string;
};

type Props = {
  caseId: string;
  subcaseId: string;
};

export default function SubcaseAssigned({ caseId, subcaseId }: Props) {
  const [employees, setEmployees] = useState<SubEmpRow[]>([]);
  const [assignedId, setAssignedId] = useState<string | null>(null);
  const [assignedName, setAssignedName] = useState<string>("Unassigned");
  const [canEdit, setCanEdit] = useState(false);
  const [sessionUserId, setSessionUserId] = useState<string | null>(null);
  const [subcaseDept, setSubcaseDept] = useState<string | null>(null);

  // get session
  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (session?.user) setSessionUserId(session.user.id);
    };
    getSession();
  }, []);

  // fetch subcase assigned employee and department
  useEffect(() => {
    const fetchAssigned = async () => {
      const { data, error } = await supabase
        .from("subcases")
        .select("assigned_to, department")
        .eq("subcase_id", subcaseId)
        .maybeSingle();

      if (error) return;

      const dept = data?.department ?? null;
      setSubcaseDept(dept);

      const assignedEmpId = data?.assigned_to ?? null;
      setAssignedId(assignedEmpId);

      // We can't set name yet because employees may not be loaded
    };

    if (subcaseId) fetchAssigned();
  }, [subcaseId]);

  // fetch all subcase employees **after department is known**
  useEffect(() => {
    const fetchEmployees = async () => {
      if (!subcaseDept) return;

      const { data, error } = await supabase
        .from("subcase_employee")
        .select("name, subcase_emp_id, auth_id")
        .eq("department", subcaseDept);

      if (!error) setEmployees(data || []);
    };

    fetchEmployees();
  }, [subcaseDept]);

  // update assigned name when employees or assignedId changes
  useEffect(() => {
    const emp = employees.find((e) => e.subcase_emp_id === assignedId);
    setAssignedName(emp?.name || "Unassigned");
  }, [assignedId, employees]);

  // check if current user is assigned to the parent case
  useEffect(() => {
    const checkCanEdit = async () => {
      if (!sessionUserId) return;

      const { data } = await supabase
        .from("cases")
        .select("assigned_to")
        .eq("case_id", caseId)
        .maybeSingle();

      if (!data?.assigned_to) return;

      const { data: agent } = await supabase
        .from("employee")
        .select("auth_id")
        .eq("emp_id", data.assigned_to)
        .maybeSingle();

      if (agent?.auth_id === sessionUserId) setCanEdit(true);
    };

    if (caseId && sessionUserId) checkCanEdit();
  }, [caseId, sessionUserId]);

  const handleChange = async (newEmpId: string) => {
    const value = newEmpId === "unassigned" ? null : newEmpId;
    setAssignedId(value);

    const emp = employees.find((e) => e.subcase_emp_id === value);
    setAssignedName(emp?.name || "Unassigned");

    const { error } = await supabase
      .from("subcases")
      .update({ assigned_to: value })
      .eq("subcase_id", subcaseId);

    if (error) console.error("Failed to update subcase assigned_to:", error);
  };

  return (
    <div>
      {canEdit ? (
        <Select value={assignedId ?? "unassigned"} onValueChange={handleChange}>
          <SelectTrigger className="w-full max-w-48">
            <SelectValue placeholder={assignedName} />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              <SelectItem value={assignedId ?? "unassigned"}>
                {assignedName}
              </SelectItem>
              {employees
                .filter((emp) => emp.subcase_emp_id !== assignedId)
                .map((emp) => (
                  <SelectItem
                    key={emp.subcase_emp_id}
                    value={emp.subcase_emp_id || "Unassigned"}
                  >
                    {emp.name}
                  </SelectItem>
                ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      ) : (
        <Select value={assignedId ?? "unassigned"} onValueChange={handleChange}>
          <SelectTrigger className="w-full max-w-48">
            <SelectValue placeholder={assignedName} />
          </SelectTrigger>

          <SelectContent>
            <SelectGroup>
              <SelectItem value={assignedId ?? "unassigned"}>
                {assignedName}
              </SelectItem>
              {employees
                .filter((emp) => emp.subcase_emp_id !== assignedId && emp.auth_id === sessionUserId)
                .map((emp) => (
                  <SelectItem
                    key={emp.subcase_emp_id}
                    value={emp.subcase_emp_id || "Unassigned"}
                  >
                    {emp.name} (me)
                  </SelectItem>
                ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      )}
    </div>
  );
}