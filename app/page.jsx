import Reveal from "../components/Reveal";

export const metadata = { title: "Document" };

/* ------------------------------------------------------------------ */
/*  app/page.jsx                                   */
/*  Generated from the original index.html – markup is a 1:1   */
/*  copy of the DOM the browser produced for that document.            */
/* ------------------------------------------------------------------ */

export default function HomePage() {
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
      <Reveal as="button" hover entrance={false} to="/order" className="order-btn">Order Online <span className="order-icon"><i className="fa-solid fa-arrow-right" aria-hidden="true"></i></span></Reveal>{" "}
      </div>{" "}
      </nav>{" "}
      </Reveal>{" "}
      <main>{" "}
      <Reveal as="section" delay={0.1}>{" "}
      <img className="slider-image" src="https://static.tossdown.com/images/8f5e8fa1-19e4-4561-89e4-5647759c78e1.webp" alt="slider-image" />{" "}
      </Reveal>{" "}
      <Reveal as="section" delay={0.05} amount={0.1} className="our-brand">{" "}
      <h2>Welcome to <span className="futurak-font">Salt'n Pepper</span>{" "}<br />{`\r\n                Restaurants! Our Brands`}</h2>{" "}
      <p>Please click our brands below for further information, reservations or to order online!</p>{" "}
      <div className="brands-container">{" "}
      <Reveal as="div" delay={0.25} className="brands-children">{" "}
      <img className="brand-image" src="https://static.tossdown.com/site/8a66dd76-03d2-4b71-8d03-cf045f0248a7.webp" alt="brand" />{" "}
      <Reveal as="button" hover entrance={false} to="/order" className="ourbrands-btn">Order Now</Reveal>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.37} className="brands-children">{" "}
      <img className="brand-image" src="https://static.tossdown.com/site/9d9cb355-ac8c-404e-a608-c28242343cd1.webp" alt="brand" />{" "}
      <Reveal as="button" hover entrance={false} to="/order" className="ourbrands-btn">Order Now</Reveal>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.49} className="brands-children">{" "}
      <img className="brand-image" src="https://static.tossdown.com/site/f9238d0e-7c34-4139-a081-c57b7713628e.webp" alt="brand" />{" "}
      <Reveal as="button" hover entrance={false} to="/order" className="ourbrands-btn">Order Now</Reveal>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.61} className="brands-children">{" "}
      <img className="brand-image" src="https://static.tossdown.com/images/38f64422-c79a-4650-8df2-5668743154df.webp" alt="brand" />{" "}
      <Reveal as="button" hover entrance={false} to="/order" className="ourbrands-btn">Order Now</Reveal>{" "}
      </Reveal>{" "}
      </div>{" "}
      </Reveal>{" "}
      </main>{" "}
      <footer className="foot">{" "}
      <h2 className="font">{" "}
      <span>Salt'n Pepper</span>{" "}
      <br />{" "}
      </h2>{" "}
      <p id="text">Restaurant Franchises</p>{" "}
      </footer>{" "}
      <h2 className="text-2">{`Each of our franchises are individually managed. For further details, kindly contact them\r\n        directly.`}</h2>{" "}
      <div className="container-btn4">{" "}
      <div className="container my-4">{" "}
      <div className="row featurette ">{" "}
      </div>{" "}
      <Reveal as="div" className="row featurette ">{" "}
      <div className="col-md-7 order-md-1">{" "}
      <h2 className="featurette-heading fw-normal lh-1" style={{ fontFamily: "futurak", fontSize: "32px" }}>{`Salt'n\r\n                        Pepper\r\n                    `}</h2>{" "}
      <p style={{ fontFamily: "inter", fontSize: "32px", color: "red" }}>Islamabad</p>{" "}<span className="text-body-secondary">{" "}
      </span>{" "}
      <p className="lead">{" "}<i className="fi fi-sr-marker">Plot# 55, Shabbir Plaza, Blue Area, F-6, Islamabad</i>{" "}
      </p>{" "}
      <a href="051-2604904-6" style={{ textDecoration: "none", color: "white" }}><i style={{ fontSize: "14px" }} className="fa" aria-hidden="true"></i>{` Ph: 051-2604904-6\r\n                    `}</a>{" "}
      <br /><br />{" "}
      <a href="https://www.google.com/maps/place/Salt+n'Pepper/@33.7193567,73.0756551,15z/data=!4m10!1m2!2m1!1sPlot%23+55,+Shabbir+Plaza,+Blue+Area,+F-6,+Islamabad!3m6!1s0x38dfbf9b51cbfd6d:0x3f19ace9367c416f!8m2!3d33.7193567!4d73.0756551!15sCjJQbG90IyA1NSwgU2hhYmJpciBQbGF6YSwgQmx1ZSBBcmVhLCBGLTYsIElzbGFtYWJhZFovIi1wbG90IDU1IHNoYWJiaXIgcGxhemEgYmx1ZSBhcmVhIGYgNiBpc2xhbWFiYWSSARRwYWtpc3RhbmlfcmVzdGF1cmFudJoBI0NoWkRTVWhOTUc5blMwVkpRMEZuU1VSSExXUlBZMVJCRUFF4AEA!16s%2Fg%2F1hd_vgj3d?entry=ttu" id="link-1" style={{ fontSize: "2rem" }}>Get Direction <i style={{ fontSize: "24px" }} className="fas" id="order-icon" aria-hidden="true"></i></a>{" "}
      </div>{" "}
      <div className="col-md-5 order-md-2">{" "}
      <img src="https://images-beta.tossdown.com/site/eeedfcd2-f134-4748-a257-8f9eb00fe082.webp" style={{ borderRadius: "3px" }} width="480" height="281.1" alt="" bd-placeholder-img="" bd-placeholder-img-lg="" featurette-image="" img-fluid="" preserveaspectratio="xMidYMid slice" role="img" xmlns="http://www.w3.org/2000/svg" />{" "}
      </div>{" "}
      </Reveal>{" "}
      <Reveal as="div" className="row featurette ">{" "}
      <div className="col-md-7 order-md-2">{" "}
      <h2 className="featurette-heading fw-normal lh-1" style={{ fontFamily: "futurak", fontSize: "32px" }}>{`Salt'n\r\n                        Pepper\r\n                    `}</h2>{" "}
      <p style={{ fontFamily: "inter", fontSize: "32px", color: "red" }}>Faislabad</p>{" "}<span className="text-body-secondary">{`\r\n                        .`}</span>{" "}
      <p>{" "}<i className="fi fi-sr-marker"></i>4-Kohinoor City, Faisalabad</p>{" "}
      <a href=" 041-8711404" style={{ textDecoration: "none", color: "white" }}><i style={{ fontSize: "14px" }} className="fa" aria-hidden="true"></i>{` Ph: 041-8711404\r\n                    `}</a>{" "}
      <br /><br />{" "}
      <a href="https://www.google.com/maps/place/Salt'n+Pepper+Faisalabad/@31.4091532,73.1158073,16.5z/data=!4m20!1m13!4m12!1m4!2m2!1d74.2728461!2d31.469693!4e1!1m6!1m2!1s0x392268713e3c4641:0x7e76a59fd46ab22b!2sSalt+n+Pepper+Restaurant++4-Kohinoor+City,+Faisalabad!2m2!1d73.1190886!2d31.4108563!3m5!1s0x392268713e3c4641:0x7e76a59fd46ab22b!8m2!3d31.4108563!4d73.1190886!16s%2Fg%2F11c1rsjvlh" id="link-1" style={{ fontSize: "2rem" }}>Get Direction <i style={{ fontSize: "24px" }} className="fas" id="order-icon" aria-hidden="true"></i></a>{" "}
      </div>{" "}
      <div className="col-md-5">{" "}
      <img id="img-1" src="https://images-beta.tossdown.com/site/11771dbf-36a1-4684-a55e-18af61e0f77c.webp" width="456px" height="211.1" alt="" style={{ borderRadius: "3px" }} className="bd-placeholder-img bd-placeholder-img-lg featurette-image img-fluid mx-auto" preserveaspectratio="xMidYMid slice" role="img" xmlns="http://www.w3.org/2000/svg" />{" "}
      </div>{" "}
      </Reveal>{" "}
      <div className="padding-foot">{" "}
      <h4 className="main-heading-about-logo"><span className="logo-text-hold-second">{" "}</span></h4>{" "}
      <h4 className="heading-para"></h4>{" "}
      </div>{" "}
      <Reveal as="div" className="row featurette ">{" "}
      <div className="col-md-7 order-md-1">{" "}
      <h2 className="featurette-heading fw-normal lh-1" style={{ fontFamily: "futurak", fontSize: "32px" }}>{`Salt'n\r\n                        Pepper\r\n                    `}</h2>{" "}
      <p style={{ fontFamily: "inter", fontSize: "32px", color: "red" }}>{`Bahawalpur\r\n                    `}</p>{" "}<span className="text-body-secondary">{`\r\n                        .`}</span>{" "}
      <p className="lead">{" "}
      <i className="fi fi-sr-marker"></i>{` D.C Chowk, opposite Commissioner House, Bahawalpur\r\n                    `}</p>{" "}
      <a href="062-2740271-2" style={{ textDecoration: "none", color: "white" }}><i style={{ fontSize: "14px" }} className="fa" aria-hidden="true"></i>{` Ph: 062-2740271-2\r\n                    `}</a>{" "}
      <br /><br />{" "}
      <a href="www.google.com/maps/dir/31.469693,74.2728461/DC+Chowk+Bahawalpur,+9MVR%2B52V,+Unnamed+Road,+Bahawalpur+Cantt,+Bahawalpur,+Punjab+63100,+Pakistan/@28.6307798,71.8028321,8.5z/data=!4m9!4m8!1m1!4e1!1m5!1m1!1s0x393b91b5ed65b2e1:0x4c22dd01235fb159!2m2!1d71.6900492!2d29.3929964" id="link-1" style={{ fontSize: "2rem" }}>Get Direction <i style={{ fontSize: "24px" }} className="fas" id="order-icon" aria-hidden="true"></i></a>{" "}
      </div>{" "}
      <div className="col-md-5 order-md-1">{" "}
      <img id="img-1" src="https://images-beta.tossdown.com/site/b2f78afe-11e4-4af5-8aef-cff9c2908614.webp" width="456px" height="211.1" alt="" style={{ borderRadius: "3px" }} className="bd-placeholder-img bd-placeholder-img-lg featurette-image img-fluid mx-auto" preserveaspectratio="xMidYMid slice" role="img" xmlns="http://www.w3.org/2000/svg" />{" "}
      </div>{" "}
      </Reveal>{" "}
      </div>{" "}
      <Reveal as="div" delay={0.1} className="Franchise-section">{" "}
      <h2 className="Head">Salt'n Pepper</h2>{" "}
      <span className="subhead">Village Franchise</span>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.1} amount={0.1} className="cont-img-4">{" "}
      <div className="row featurette align-items-center">{" "}
      <div className="col-md-7 order-md-2">{" "}
      <h2 className="featurette-heading fw-normal lh-1" style={{ fontFamily: "apercu-font-family", letterSpacing: "3px", color: "red" }}>{`\r\n     Gujranwala `}<br /><span className="text" style={{ fontFamily: "futurak", fontSize: "3rem", color: "white" }}>Salt'n Pepper</span>{" "}<span className="text" style={{ color: "white" }}>Village</span>{" "}
      </h2>{" "}
      <p className="lead" style={{ color: "white" }}>{" "}
      <i className="fa fa-map-marker-alt" aria-hidden="true"></i>{` Adjacent to Rida Marquees /DHA Main Gate, GT Road Gujranwala Cantt\r\n    `}</p>{" "}
      <p className=""><a href="tel:051-2604904-6" className="" style={{ textDecoration: "none", color: "white" }}><i className="fa fa-phone" aria-hidden="true"></i> Ph: 055-3884500 l ,</a><a href="tel:055-3880400" style={{ textDecoration: "none", color: "white" }}>055-3880400</a></p>{" "}
      <a href="www.google.com/maps/dir/31.469693,74.2728461/DC+Chowk+Bahawalpur,+9MVR%2B52V,+Unnamed+Road,+Bahawalpur+Cantt,+Bahawalpur,+Punjab+63100,+Pakistan/@28.6307798,71.8028321,8.5z/data=!4m9!4m8!1m1!4e1!1m5!1m1!1s0x393b91b5ed65b2e1:0x4c22dd01235fb159!2m2!1d71.6900492!2d29.3929964" id="link-2" style={{ fontSize: "2rem" }}>Get Direction <i style={{ fontSize: "24px" }} className="fas" id="order-icon" aria-hidden="true"></i></a>{" "}
      </div>{" "}
      <div className="col-md-5">{" "}
      <img style={{ width: "100%", height: "auto" }} src="https://images-beta.tossdown.com/site/0df39a08-2dca-4998-adda-4ca66b1132cb.webp" alt="" className="img-fluid" />{" "}
      </div>{" "}
      </div>{" "}
      </Reveal>{" "}
      <div className="text-4">{" "}
      <p className="main-title">Salt'n Pepper</p>{" "}
      <p className="sub-title">Express Franchise <span className="status">(Opening Soon)</span></p>{" "}
      </div>{" "}
      <Reveal as="div" delay={0.1} amount={0.2} className="express-franchise">{" "}
      <div className="children" id="box-1"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <h4>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      </h4><h2 className="express-text">Burewala</h2>{" "}
      </div>{" "}
      <div className="children" id="box-1"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      <h2 className="express-text">Blue World City</h2>{" "}
      <h2 className="express-text">Rawalpindi</h2>{" "}
      </div>{" "}
      <div className="children" id="box-1"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      <h2 className="express-text">Al-Jalil Garden</h2>{" "}
      <h2 className="express-text">Sharqpur</h2>{" "}
      </div>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.25} amount={0.2} className="express-franchise">{" "}
      <div className="children" id="box-1"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <h4>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      </h4><h2 className="express-text">Burewala</h2>{" "}
      </div>{" "}
      <div className="children" id="box-1"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      <h2 className="express-text">Blue World City</h2>{" "}
      <h2 className="express-text">Rawalpindi</h2>{" "}
      </div>{" "}
      <div className="children" id="box-1"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      <h2 className="express-text">Al-Jalil Garden</h2>{" "}
      <h2 className="express-text">Sharqpur</h2>{" "}
      </div>{" "}
      </Reveal>{" "}
      <Reveal as="div" delay={0.4} amount={0.2} className="cont-card">{" "}
      <div className="child" id="box-5"><img src="https://static.tossdown.com/images/d837768e-a445-459c-9eb9-f3026c3a821c.webp" alt="" />{" "}
      <p className="text-express-franchise">Opening Soon</p>{" "}
      <span className="logo-text-hold-second">Salt'n Pepper <br /></span>{" "}
      <span className="express-text">Express</span>{" "}
      <h2 className="express-text">Khariyan</h2>{" "}
      </div>{" "}
      </Reveal>{" "}
      <Reveal as="div" className="ending">{" "}
      <h3 className="ending-1">Warning</h3>{" "}
      <p className="ending-2">{`\r\n                :file_get_contents(https://graph.instagram.com/me/media?fields=id,media_url,permalink,media_type&access_token=IGAAmRMDsq7KJBZAE1rdnJnaE9yUTVONFNvWU51b3ZAmUlRpcFBSU080OEpxM3VURGtXaDV6ckJRRXV1UVQ2X28tWG5EOXFDVjR3Vzl1ZAmEtaEdXM1FkMDUxNG1TVDc1eWZAlcXNra0VwbHpCOHN5WEdEak1DWG94bGtZAWERrME41dwZDZD):\r\n                failed to open stream: HTTP request failed! HTTP/1.1 400 Bad Request in\r\n                /var/ww`}</p>{" "}
      <p className="ending-3">/var/www/html/sites/ordrz.com/app/views/theme/index.phtml(103) : eval()'d code <br />{`\r\n                on line `}<br />{`\r\n                64`}</p>{" "}
      </Reveal>{" "}
      <Reveal as="h1" delay={0.1} className="social-feed">Social Feed</Reveal>{" "}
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
      <script src="https://kit.fontawesome.com/9aded8b196.js" crossOrigin="anonymous"></script>{" "}
      </div>
    </>
  );
}
