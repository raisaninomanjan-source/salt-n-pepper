import Reveal from "../../components/Reveal";
import OrderFlow from "../../components/OrderFlow";

export const metadata = { title: "Order Online" };

/* ------------------------------------------------------------------ */
/*  app/order/page.jsx                                                 */
/*  The Menu / Order page behind every "Order Online" / "Order Now"    */
/*  button. Header + footer are copied verbatim from the home page so  */
/*  the route wears the exact same design; only the middle is the new  */
/*  interactive flow (components/OrderFlow.jsx).                       */
/* ------------------------------------------------------------------ */

export default function OrderPage() {
  return (
    <>
      <link
        rel="stylesheet"
        href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.7/dist/css/bootstrap.min.css"
        integrity="sha384-LN+7fdVzj6u52u30Kp6M/trliBMCMKTyK833zpbD+pXdCLuTusPj697FH4R/5mcr"
        crossOrigin="anonymous"
      />
      <link rel="stylesheet" href="https://cdn-uicons.flaticon.com/uicons-solid-rounded/css/uicons-solid-rounded.css" />
      <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.5.0/css/all.min.css" />
      <link rel="stylesheet" href="/style.css" />
      <link rel="stylesheet" href="/order.css" />
      {" "}
      <Reveal as="header" y={-30} duration={0.6}>{" "}
      <nav>{" "}
      <div className="logo">{" "}
      <img className="main-logo" src="./assets/images/saltandpepper.webp" alt="logo-image" />{" "}
      </div>{" "}
      <div className="nav-items">{" "}
      <a href="/">Home</a>{" "}
      <a href="/about">About Us</a>{" "}
      <a href="/publication">Publications</a>{" "}
      <a href="/getfranchises">Get a Franchise</a>{" "}
      <Reveal as="button" hover entrance={false} className="order-btn" to="/order">Order Online <span className="order-icon"><i className="fa-solid fa-arrow-right" aria-hidden="true"></i></span></Reveal>{" "}
      </div>{" "}
      </nav>{" "}
      </Reveal>{" "}
      <main>{" "}
      <div className="order-page">{" "}
      <OrderFlow />{" "}
      </div>{" "}
      </main>{" "}
      <Reveal as="section" y={30} amount={0.08} className="footer_section">{" "}
      <div className="custom_container">{" "}
      <div className="footer_data_box">{" "}
      <div className="footer_data_box_detail">{" "}
      <div className="footer_detail_box_one">{" "}
      <a className="footer_logo" href="/">{" "}
      <img className="web-logo" src="https://static.tossdown.com/images/da52b9b3-ba03-4d41-bc8f-ac9e7d6a598b.webp" />{" "}
      </a>{" "}
      <p>The Salt’n Pepper Restaurants are an example of gracious dinning, outstanding service, extraordinary classic and contemporary cuisine...</p>{" "}
      <ul className="info-usefull-links">{" "}
      <li><a href="/terms-conditions">{"Terms & conditions"}</a></li>{" "}
      <li><a href="/privacy-policy"> Privacy policy</a></li>{" "}
      </ul>{" "}
      </div>{" "}
      </div>{" "}
      <div className="footer_data_box_detail">{" "}
      <div className="footer_detail_box_two">{" "}
      <div className="footer_detail_box_heading">{" "}
      <h3 className="footer_collapse_icons">Site Links</h3>{" "}
      </div>{" "}
      <div className="modcontent panel" style={{ display: "block" }}>{" "}
      <ul className="footer_detail_box_content_list">{" "}
      <li><a href="/">Home</a></li>{" "}
      <li><a href="/about">About Us</a></li>{" "}
      <li><a href="/publication">Publications</a></li>{" "}
      <li><a href="/getfranchises">Get a Franchise</a></li>{" "}
      <li><a href="/feedback">Feedback</a></li>{" "}
      <li><a href="/contact">Contact us</a></li>{" "}
      </ul>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      <div className="footer_data_box_detail">{" "}
      <div className="footer_detail_box_two">{" "}
      <div className="footer_detail_box_heading">{" "}
      <h3 className="footer_collapse_icons">Contact Us</h3>{" "}
      </div>{" "}
      <div className="modcontent panel" style={{ display: "block" }}>{" "}
      <ul className="footer_contact_list">{" "}
      <li className="contact_heading">Head office Address</li>{" "}
      <li><a>Foodconsults (Pvt) Ltd<br />23-Usman Block, New GardenTown, Lahore, Pakistan</a></li>{" "}
      <li className="contact_heading">Head office number</li>{" "}
      <li><a href="tel:+92 42 358 509 31">+92 42 358 509 31</a></li>{" "}
      <li><a href="tel:+92 42 358 509 30">+92 42 358 509 30</a></li>{" "}
      <li className="contact_heading">Email Address</li>{" "}
      <li><a href="mailto:snpfood@brain.net.pk">snpfood@brain.net.pk</a></li>{" "}
      <li className="contact_heading">Free delivery number</li>{" "}
      <li><a href="tel:+92 42 111 100 678">+92 42 111 100 678</a></li>{" "}
      <li><a href="tel:03 111 444 610">+92 03 111 444 610</a></li>{" "}
      </ul>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      <div className="footer_data_box_detail hide-responsive">{" "}
      <div className="footer_detail_box_two">{" "}
      <div className="footer_detail_box_heading">{" "}
      <h3 className="footer_collapse_icons">Follow Us</h3>{" "}
      </div>{" "}
      <div className="modcontent panel" style={{ display: "block" }}>{" "}
      <div className="footer_socail_links">{" "}
      <a href="https://www.facebook.com/TheSaltnPepperRestaurants/" target="blank"><i className="fab fa-facebook-f" aria-hidden="true"></i></a>{" "}
      <a href="https://www.instagram.com/saltnpepperrestaurants/" target="blank"><i className="fab fa-instagram" aria-hidden="true"></i></a>{" "}
      <a href="https://twitter.com/snprestaurant" target="blank"><i className="fab fa-twitter" aria-hidden="true"></i></a>{" "}
      </div>{" "}
      <div className="googles-links-holder">{" "}
      <ul>{" "}
      <li><a target="_blank" className="app-store" rel="noopener" href="https://apps.apple.com/tr/app/saltn-pepper/id1631088988"><img src="https://static.tossdown.com/images/15a204d9-9623-4aea-8c7a-a4419417ee7e.webp" /></a></li>{" "}
      <li><a target="_blank" className="app-ios" rel="noopener" href="https://play.google.com/store/apps/details?id=com.hifood.saltnpepperpk&amp;hl=en_US&amp;gl=US"><img src="https://static.tossdown.com/images/c5c0daad-373c-4dd5-a8e8-6dcbbd142963.webp" /></a></li>{" "}
      </ul>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      <div className="footer_data_box_detail resp-only-show">{" "}
      <div className="footer_detail_box_two">{" "}
      <div className="modcontent">{" "}
      <div className="footer_socail_links">{" "}
      <a href="https://www.facebook.com/TheSaltnPepperRestaurants/" target="blank"><i className="fab fa-facebook-f" aria-hidden="true"></i></a>{" "}
      <a href="https://www.instagram.com/saltnpepperrestaurants/" target="blank"><i className="fab fa-instagram" aria-hidden="true"></i></a>{" "}
      <a href="https://twitter.com/snprestaurant" target="blank"><i className="fab fa-twitter" aria-hidden="true"></i></a>{" "}
      </div>{" "}
      <div className="googles-links-holder">{" "}
      <ul>{" "}
      <li><a target="_blank" className="app-store" rel="noopener"><img src="https://static.tossdown.com/images/15a204d9-9623-4aea-8c7a-a4419417ee7e.webp" /></a></li>{" "}
      <li><a target="_blank" className="app-ios" rel="noopener"><img src="https://static.tossdown.com/images/c5c0daad-373c-4dd5-a8e8-6dcbbd142963.webp" /></a></li>{" "}
      </ul>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      <section className="copy_right_manin-second padding_top_10 padding_bottom_10">{" "}
      <div className="container">{" "}
      <div className="row">{" "}
      <div className="col-md-6">{" "}
      <div className="copy_right_text1 text-left">© 2023 <span>Salt'n Pepper Restaurant.</span></div>{" "}
      </div>{" "}
      <div className="col-md-6">{" "}
      <div className="copy_right_text1 text-right"><span>Powered By <a target="_blank" href="https://tossdown.com" rel="noopener">tossdown.com</a></span></div>{" "}
      </div>{" "}
      </div>{" "}
      </div>{" "}
      </section>{" "}
      <div className="footer-snp-layer">{" "}
      <img src="https://images-beta.tossdown.com/site/a4195117-d4ae-45d4-9088-21162bacdfb1.webp" />{" "}
      </div>{" "}
      </Reveal>{" "}
      <script src="https://kit.fontawesome.com/9aded8b196.js" crossOrigin="anonymous"></script>
    </>
  );
}
