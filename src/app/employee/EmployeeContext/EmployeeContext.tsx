import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface EmployeeData {
  name: string;
  firstName: string;
  department: string;
  email: string;
  subcase_emp_id: string;
}

interface EmployeeContextType {
  employee: EmployeeData | null;
  loading: boolean;
}

const EmployeeContext = createContext<EmployeeContextType>({ employee: null, loading: true });

export function EmployeeProvider({ children }: { children: React.ReactNode }) {
  const [employee, setEmployee] = useState<EmployeeData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchEmployee = async (userId: string, email: string) => {
    // Try auth_id first, fallback to email
    let data = null;
    const { data: byAuthId } = await supabase
      .from("subcase_employee")
      .select("name, department, email, subcase_emp_id")
      .eq("auth_id", userId)
      .maybeSingle();

    if (byAuthId) {
      data = byAuthId;
    } else {
      const { data: byEmail } = await supabase
        .from("subcase_employee")
        .select("name, department, email, subcase_emp_id")
        .eq("email", email)
        .maybeSingle();
      data = byEmail;
    }

    if (data) {
      setEmployee({
        name: data.name ?? "",
        firstName: data.name?.split(" ")[0] ?? "",
        department: data.department ?? "",
        email: data.email ?? "",
        subcase_emp_id: data.subcase_emp_id ?? "",
      });
    } else {
      setEmployee(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user) {
        fetchEmployee(user.id, user.email ?? "");
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user) {
        fetchEmployee(session.user.id, session.user.email ?? "");
      } else if (event === "SIGNED_OUT") {
        setEmployee(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <EmployeeContext.Provider value={{ employee, loading }}>
      {children}
    </EmployeeContext.Provider>
  );
}

export const useEmployee = () => useContext(EmployeeContext);