import TLink from "@/components/TLink";

export default function NotFound() {
  return (
    <section className="empty on-blue">
      <div className="wrap" data-enter>
        <p className="eyebrow">404</p>
        <h1 className="h1">
          This pond
          <br />
          <span className="it">is empty</span>
        </h1>
        <p className="body">The page you were looking for has swum off. The koi are still at home.</p>
        <TLink href="/" className="btn btn-light">
          Back to the home page <span className="arrow">→</span>
        </TLink>
      </div>
    </section>
  );
}
