import Header from "../components/Header/Header";
import Footer from "../components/Footer/Footer";

export default function Layout({ children }) {
  return (
    <>
      <Header />
      <main className="container" role="main">
        {children}
      </main>
      <Footer />
    </>
  );
}
