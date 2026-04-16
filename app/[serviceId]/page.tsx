import { redirect } from "next/navigation";

export default function ServicePage({ params }: { params: { serviceId: string } }) {
  redirect(`/${params.serviceId}/courses`);
}
