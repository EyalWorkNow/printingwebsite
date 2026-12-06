import { A11yControls } from "@/components/a11y-menu";
import { getI18n } from "@/i18n/server";

export default async function Q1Layout({ children }: { children: React.ReactNode }) {
  const { d, href } = await getI18n();

  return (
    <>
      {children}
      <A11yControls labels={d.a11y} statementHref={href("/accessibility")} />
    </>
  );
}
