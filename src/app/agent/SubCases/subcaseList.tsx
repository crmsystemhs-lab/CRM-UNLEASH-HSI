import { supabase } from "@/lib/supabaseClient";
import { useEffect, useState } from "react";
import type { TSubcase } from "./subcase.type";
import SubcaseTable from "./subCaseTable";
import AddSubcase from "@/app/agent/SubCases/addSubcase";

export default function subcaseList({ case_id }: { case_id?: string }) {
  const [subcase, setSubcase] = useState<TSubcase[]>([]);
  const [isAssigned, setIsAssigned] = useState(false);
  const [loading, setLoading] = useState(true);
  const c_id = Number(case_id);

  const fetchCase = async () => {
    const { data, error } = await supabase
      .from("subcases")
      .select("*")
      .eq("case_id", c_id)

    if (error) console.error(error);
    else {
        setSubcase(data || []);
        setLoading(false)
    }
  };

  useEffect(() => {
      fetchCase();
  }, [case_id]);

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
        .eq("case_id", case_id)
        .single();

      if (empError) {
        console.error("Error fetching case assignment", empError);
        return;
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
      if (case_id) {
          fetchCaseAssigned();
      }
  }, [case_id]);
    
  return (
    <div className="col-span-2 bg-[#e6ecf5] dark:bg-[#23243a] rounded-xl shadow-md p-5 mt-4">
      <div className="flex justify-between items-center mb-4 border-b border-[#c9d4e8] dark:border-[#393053] pb-2">
        <h3 className="font-bold text-base text-[#18122B] dark:text-white">
          Subcases
        </h3>

        {isAssigned && (
          <AddSubcase case_id={case_id} onSuccess={fetchCase} />
        )}
      </div>

      <SubcaseTable subcaseDetails={subcase} pageSize={3} loading={loading}/>
    </div>
  )
}
