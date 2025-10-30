interface OrganizerLayoutProps {
  children?: React.ReactNode;
  title?: string;
}

function OrganizerLayout({ children }: OrganizerLayoutProps) {
  return <>{children}</>;
}

export default OrganizerLayout;
export { OrganizerLayout };