import { supabase } from "../../../../../lib/supabaseClient";
import { useEffect, useState } from "react";

type CustomerRow = {
  name: string;
};

type Props = {
  id: string;
};

export default function Customer({ id }: Props) {
  const [customer, setCustomer] = useState<CustomerRow | null>(null);

  useEffect(() => {
    const fetchCustomer = async () => {
      const { data, error } = await supabase
        .from("customer")
        .select("name")
        .eq("customer_id", id)
        .single();

      if (error) {
        console.error("Error fetching customer:", error);
      } else {
        setCustomer(data);
      }
    };

    fetchCustomer();
  }, [id]);

  return (
    <div>
      <p>{customer?.name || "Loading..."}</p>
    </div>
  )
}
