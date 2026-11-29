import Nav from "./components/Nav.jsx";
import Hero from "./components/Hero.jsx";
import About from "./components/About.jsx";
import Focus from "./components/Focus.jsx";
import CaseStudies from "./components/CaseStudies.jsx";
import Experience from "./components/Experience.jsx";
import Projects from "./components/Projects.jsx";
import Contact from "./components/Contact.jsx";
import Footer from "./components/Footer.jsx";

export default function App() {
  return (
    <>
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <About />
        <Focus />
        <CaseStudies />
        <Experience />
        <Projects />
        <Contact />
      </main>
      <Footer />
    </>
  );
}
