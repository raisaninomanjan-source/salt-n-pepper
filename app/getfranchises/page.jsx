import Reveal from "../../components/Reveal";

export const metadata = { title: "Get a Franchise" };

/* ------------------------------------------------------------------ */
/*  app/getfranchises/page.jsx                     */
/*  Generated from the original getfranchises.html – markup is a 1:1   */
/*  copy of the DOM the browser produced for that document.            */
/* ------------------------------------------------------------------ */

export default function GetFranchisesPage() {
  return (
    <>
      <link rel="stylesheet" href="/get.css" />
      {" "}
      <Reveal as="header" y={-30} duration={0.6}>{" "}
      <nav>{" "}
      <div className="logo">{" "}
      <img className="main-logo" src="https://images-beta.tossdown.com/site/65b73fb7-2706-4440-87b9-9555fcd0ba80.webp" alt="logo-image" />{" "}
      </div>{" "}
      <div className="nav-items">{" "}
      <a href="/">Home</a>{" "}
      <a href="/about">About Us</a>{" "}
      <a href="/publication">Publications</a>{" "}
      <a href="/getfranchises">{" "}
      <Reveal as="button" hover entrance={false} className="get-frinchise">Get a Franchise</Reveal>{" "}
      </a>{" "}
      <Reveal as="button" hover entrance={false} to="/order" className="order-btn">Order Online <span className="order-icon"><i className="fa-solid fa-arrow-right"></i></span></Reveal>{" "}
      </div>{" "}
      </nav>{" "}
      </Reveal>{" "}
      <section className="franchise-section">{" "}
      <h2 className="franchise-title">Get a Franchise</h2>{" "}
      <form id="franchiseForm" className="franchise-form">{" "}
      <div className="form-row">{" "}
      <Reveal as="div" delay={0.15} amount={0.3} className="form-group">{" "}
      <label>Name</label>{" "}
      <input type="text" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.23} amount={0.3} className="form-group">{" "}
      <label>Email</label>{" "}
      <input type="email" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      </div>{" "}
      <div className="form-row">{" "}
      <Reveal as="div" delay={0.31} amount={0.3} className="form-group">{" "}
      <label>Phone Number</label>{" "}
      <input type="text" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.39} amount={0.3} className="form-group">{" "}
      <label>Mobile Number</label>{" "}
      <input type="text" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      </div>{" "}
      <div className="form-row">{" "}
      <Reveal as="div" delay={0.47} amount={0.3} className="form-group">{" "}
      <label>City</label>{" "}
      <input type="text" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.55} amount={0.3} className="form-group">{" "}
      <label>Province</label>{" "}
      <input type="text" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      </div>{" "}
      <div className="form-row">{" "}
      <Reveal as="div" delay={0.63} amount={0.3} className="form-group">{" "}
      <label>Country</label>{" "}
      <input type="text" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.71} amount={0.3} className="form-group">{" "}
      <label>Brands</label>{" "}
      <input type="text" placeholder="Which brand are you interested in" required />{" "}
      <span className="error-icon">!</span>{" "}
      </Reveal>{" "}
      </div>{" "}
      <Reveal as="button" hover entrance={false} type="submit" className="button-wrap">SUBMIT</Reveal>{" "}
      </form>{" "}
      </section>{" "}
      <script src="get-franchise.js"></script>{" "}
      <Reveal as="section" y={30} amount={0.1} className="footer">{" "}
      <div className="container">{" "}
      <div className="footer-content-wrapper">{" "}
      <div className="footer-section">{" "}
      <a className="footer-logo" href="/">{" "}
      <img className="logo-image" src="https://static.tossdown.com/images/da52b9b3-ba03-4d41-bc8f-ac9e7d6a598b.webp" alt="Salt n Pepper Logo" />{" "}
      </a>{" "}
      <p>{`\r\n                        The Salt’n Pepper Restaurants are an example of gracious dining, outstanding service,\r\n                        extraordinary classic and contemporary cuisine.\r\n                        The restaurants have become the ultimate dining destinations in Lahore.\r\n                    `}</p>{" "}
      <ul className="policy-links">{" "}
      <li><a href="/terms-conditions">{"Terms & Conditions"}</a></li>{" "}
      <li><a href="/privacy-policy">Privacy Policy</a></li>{" "}
      </ul>{" "}
      </div>{" "}
      <div className="footer-section">{" "}
      <h3 className="footer-heading">Site Links</h3>{" "}
      <ul className="footer-links">{" "}
      <li><a href="/">Home</a></li>{" "}
      <li><a href="/about">About Us</a></li>{" "}
      <li><a href="/publication">Publications</a></li>{" "}
      <li><a href="/getfranchises">Get a Franchise</a></li>{" "}
      <li><a href="/feedback">Feedback</a></li>{" "}
      <li><a href="/contact">Contact Us</a></li>{" "}
      </ul>{" "}
      </div>{" "}
      <div className="footer-section">{" "}
      <h3 className="footer-heading">Contact Us</h3>{" "}
      <ul className="contact-info">{" "}
      <li className="label">Head Office Address</li>{" "}
      <li><a>Foodconsults (Pvt) Ltd<br />23-Usman Block, New Garden Town, Lahore, Pakistan</a></li>{" "}
      <li className="label">Head Office Numbers</li>{" "}
      <li><a href="tel:+924235850931">+92 42 358 509 31</a></li>{" "}
      <li><a href="tel:+924235850930">+92 42 358 509 30</a></li>{" "}
      <li className="label">Email Address</li>{" "}
      <li><a href="mailto:snpfood@brain.net.pk">snpfood@brain.net.pk</a></li>{" "}
      <li className="label">Free Delivery Numbers</li>{" "}
      <li><a href="tel:+9242111100678">+92 42 111 100 678</a></li>{" "}
      <li><a href="tel:+923111444610">+92 03 111 444 610</a></li>{" "}
      </ul>{" "}
      </div>{" "}
      <div className="footer-section desktop-only">{" "}
      <h3 className="footer-heading">Follow Us</h3>{" "}
      <div className="social-links">{" "}
      <a href="https://www.facebook.com/TheSaltnPepperRestaurants/" target="_blank"><i className="fab fa-facebook-f"></i></a>{" "}
      <a href="https://www.instagram.com/saltnpepperrestaurants/" target="_blank"><i className="fab fa-instagram"></i></a>{" "}
      <a href="https://twitter.com/snprestaurant" target="_blank"><i className="fab fa-twitter"></i></a>{" "}
      </div>{" "}
      <div className="app-links">{" "}
      <a target="_blank" href="https://apps.apple.com/tr/app/saltn-pepper/id1631088988">{" "}
      <img src="https://static.tossdown.com/images/15a204d9-9623-4aea-8c7a-a4419417ee7e.webp" alt="App Store" />{" "}
      </a>{" "}
      <a target="_blank" href="https://play.google.com/store/apps/details?id=com.hifood.saltnpepperpk">{" "}
      <img src="https://static.tossdown.com/images/c5c0daad-373c-4dd5-a8e8-6dcbbd142963.webp" alt="Google Play" />{" "}
      </a>{" "}
      </div>{" "}
      </div>{" "}
      </div></div></Reveal>
    </>
  );
}
