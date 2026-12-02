import Reveal from "../../components/Reveal";

export const metadata = { title: "publications" };

/* ------------------------------------------------------------------ */
/*  app/publication/page.jsx                       */
/*  Generated from the original publication.html – markup is a 1:1   */
/*  copy of the DOM the browser produced for that document.            */
/* ------------------------------------------------------------------ */

export default function PublicationsPage() {
  return (
    <>
      <link rel="stylesheet" href="/publication.css" />
      {" "}
      <script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/js/bootstrap.bundle.min.js" integrity="sha384-ndDqU0Gzau9qJ1lfW4pNLlhNTkCfHzAVBReH9diLvGRem5+R9g2FzA8ZGN954O5Q" crossOrigin="anonymous"></script>{" "}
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
      <Reveal as="div" amount={0.1} className="section-wrapper">{" "}
      <div className="container">{" "}
      <div className="row">{" "}
      <div className="column-half">{" "}
      <div className="image-box">{" "}
      <img src="https://images-beta.tossdown.com/site/22fa9f8e-64ff-4eb4-ac4c-19a378cf20af.webp" alt="Publication 1" />{" "}
      </div>{" "}
      </div>{" "}
      <div className="column-half">{" "}
      <div className="image-box">{" "}
      <img src="https://images-beta.tossdown.com/site/216c6184-1ad5-43bd-88c3-62c42dea8486.webp" alt="Publication 2" />{" "}
      </div>{" "}
      </div>{" "}
      <div className="column-full">{" "}
      <Reveal as="div" delay={0.25} className="info-box">{" "}
      <h3>Available at following branches</h3>{" "}
      <div className="branch-info">{" "}
      <span>Salt’n Pepper Restaurant – Mall Road</span>{" "}
      <p>26, Mall Road, Lahore, Pakistan</p>{" "}
      <a href="tel:04237244009">04237244009</a>{" "}
      </div>{" "}
      <div className="branch-info">{" "}
      <span>Salt’n Pepper Restaurant – Liberty Market</span>{" "}
      <p>48 – Commercial Zone, Liberty Market, Lahore, Pakistan</p>{" "}
      <a href="tel:04235752893">04235752893</a>{" "}
      </div>{" "}
      <div className="branch-info">{" "}
      <span>Salt’n Pepper Village – Lahore</span>{" "}
      <p>103-B II, MM Alam Road, Lahore, Pakistan</p>{" "}
      <a href="tel:04235750735">04235750735</a>{" "}
      </div>{" "}
      <div className="branch-info">{" "}
      <span>Salt’ n Pepper – Islamabad</span>{" "}
      <p>Plot# 55, Shabbir Plaza, Blue Area, F-6, Islamabad</p>{" "}
      <a href="tel:0512604904-6">0512604904-6</a>{" "}
      </div>{" "}
      <div className="branch-info">{" "}
      <span>Salt’n Pepper – Faisalabad</span>{" "}
      <p>14-Kohinoor City, Faisalabad</p>{" "}
      <a href="tel:0418711404">0418711404</a>{" "}
      </div>{" "}
      </Reveal>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      </Reveal>{" "}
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
