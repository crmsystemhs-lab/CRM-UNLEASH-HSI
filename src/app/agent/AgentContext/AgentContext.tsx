import { createContext, useContext, useEffect, useState } from "react";
import { supabase } from "@/lib/supabaseClient";

interface AgentData {
  name: string;
  firstName: string;
  department: string;
  email: string;
  emp_id: string;
}

interface AgentContextType {
  agent: AgentData | null;
  loading: boolean;
}

const AgentContext = createContext<AgentContextType>({ agent: null, loading: true });

export function AgentProvider({ children }: { children: React.ReactNode }) {
  const [agent, setAgent] = useState<AgentData | null>(null);
  const [loading, setLoading] = useState(true);

  const fetchAgent = async (email: string) => {
    const { data } = await supabase
      .from("employee")
      .select("name, department, email, emp_id")
      .eq("email", email)
      .single();

    if (data) {
      setAgent({
        name: data.name ?? "",
        firstName: data.name?.split(" ")[0] ?? "",
        department: data.department ?? "",
        email: data.email ?? "",
        emp_id: data.emp_id ?? "",
      });
    } else {
      setAgent(null);
    }
    setLoading(false);
  };

  useEffect(() => {
    supabase.auth.getUser().then(({ data: { user } }) => {
      if (user?.email) {
        fetchAgent(user.email);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "SIGNED_IN" && session?.user?.email) {
        fetchAgent(session.user.email);
      } else if (event === "SIGNED_OUT") {
        setAgent(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  return (
    <AgentContext.Provider value={{ agent, loading }}>
      {children}
    </AgentContext.Provider>
  );
}

export const useAgent = () => useContext(AgentContext);