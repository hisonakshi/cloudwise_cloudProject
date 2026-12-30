import "./globals.css";
export const metadata = { title: "CloudWise" };
export default function Layout({ children }) {
  return (<html lang="en"><body><nav><a href="/">CloudWise</a><a href="/compare">Compare</a><a href="/how-we-decide">How we decide</a></nav><main>{children}</main></body></html>);
}
