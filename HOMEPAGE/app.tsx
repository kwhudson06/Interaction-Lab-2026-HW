import { useState, type CSSProperties } from "react";

const asset = (name: string) => `/assets/${name}`;

type ImageLayerProps = {
  alt: string;
  file: string;
  style: CSSProperties;
  cropStyle?: CSSProperties;
  onSelect?: (bottle: SelectedBottle) => void;
};

type SelectedBottle = {
  alt: string;
  file: string;
  cropStyle?: CSSProperties;
  aspectRatio: number;
};

function ImageLayer({ alt, file, style, cropStyle, onSelect }: ImageLayerProps) {
  const image = (
    <img
      alt={alt}
      className={cropStyle ? "cropped-image" : "fitted-image"}
      src={asset(file)}
      style={cropStyle}
    />
  );

  if (onSelect) {
    const width = Number.parseFloat(String(style.width));
    const height = Number.parseFloat(String(style.height));

    return (
      <button
        aria-label={`Focus on ${alt}`}
        className="image-layer bottle-layer"
        onClick={() =>
          onSelect({
            alt,
            file,
            cropStyle,
            aspectRatio: (width * 1440) / (height * 954),
          })
        }
        style={style}
        type="button"
      >
        {image}
      </button>
    );
  }

  return (
    <div className="image-layer" style={style}>
      {image}
    </div>
  );
}

const links = [
  {
    className: "walk-link",
    label: "MY WALK JOURNAL",
  },
  {
    className: "smell-link",
    label: (
      <>
        <small>INTERVIEWS</small>
        <strong>SMELL</strong>
        <span>ABOUT</span>
      </>
    ),
  },
  {
    className: "jersey-link",
    label: (
      <>
        <small>How to Make a Super Simple</small>
        <strong>Jersey Club Beat</strong>
      </>
    ),
  },
  {
    className: "visual-link",
    label: (
      <>
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <i aria-hidden="true" />
        <strong>
          Visual Only
          <br />
          Webpage
        </strong>
      </>
    ),
  },
  {
    className: "roy-link",
    label: (
      <>
        <span>Roy Lichtenstein</span>
        <span>Recreation</span>
      </>
    ),
  },
  {
    className: "vice-link",
    label: (
      <>
        <strong>VICE</strong>
        <span>MAGAZINE</span>
      </>
    ),
  },
];

export default function App() {
  const [selectedBottle, setSelectedBottle] = useState<SelectedBottle | null>(null);
  const focusedTab =
    selectedBottle?.file === "66536.png"
      ? "walk"
      : selectedBottle?.file === "f3df8.png"
        ? "smell"
        : selectedBottle?.file === "10005.png"
          ? "roy"
          : selectedBottle?.file === "f7f52.png"
            ? "vice"
        : null;
  const BottleLayer = (props: Omit<ImageLayerProps, "onSelect">) => (
    <ImageLayer {...props} onSelect={setSelectedBottle} />
  );

  return (
    <main className="portfolio">
      <section className="display-case" aria-label="A collection of student design projects">
        <div className={`shelf-content${selectedBottle ? " is-blurred" : ""}`}>
          <img
            alt=""
            aria-hidden="true"
            className="cabinet"
            src={asset("d73c4.png")}
          />

          <BottleLayer alt="Toro bottle design" file="fb22e.png" style={{ left: "19.65%", top: "4.82%", width: "14.86%", height: "25.47%" }} cropStyle={{ height: "113.38%", top: "-0.1%" }} />
          <BottleLayer alt="Amyl bottle design" file="faa02.png" style={{ left: "30%", top: "4.72%", width: "11.6%", height: "25.37%" }} cropStyle={{ height: "107.62%", top: "-0.09%" }} />
          <BottleLayer alt="My Walk Journal bottle design" file="66536.png" style={{ left: "33.26%", top: "4.82%", width: "19.17%", height: "28.93%" }} />
          <BottleLayer alt="Blue bottle design" file="664fc.png" style={{ left: "42.85%", top: "6.71%", width: "13.96%", height: "23.38%" }} cropStyle={{ height: "115.93%", top: "-0.06%" }} />
          <BottleLayer alt="Platinum Extreme bottle design" file="ec838.png" style={{ left: "49.1%", top: "4.4%", width: "15.14%", height: "25.89%" }} cropStyle={{ height: "115.54%", top: "-0.08%" }} />
          <BottleLayer alt="Super Premium bottle design" file="df8b7.png" style={{ left: "56.67%", top: "3.04%", width: "15.07%", height: "31.13%" }} />
          <BottleLayer alt="Gold Label Amsterdam bottle design" file="6e74e.png" style={{ left: "64.1%", top: "4.3%", width: "15.21%", height: "29.45%" }} />
          <ImageLayer alt="AirPods Lightning Connector package" file="59b58.png" style={{ left: "75.97%", top: "3.25%", width: "18.13%", height: "27.36%" }} />

          <BottleLayer alt="Super Rush bottle design" file="ed24d.png" style={{ left: "23.47%", top: "44.97%", width: "7.5%", height: "18.34%" }} />
          <BottleLayer alt="Quick Silver bottle design" file="31464.png" style={{ left: "28.75%", top: "44.76%", width: "8.06%", height: "18.55%" }} />
          <BottleLayer alt="Smell project bottle design" file="bda7a.png" style={{ left: "32.08%", top: "35.74%", width: "15%", height: "29.14%" }} />
          <BottleLayer alt="Vice bottle design" file="f7f52.png" style={{ left: "42.64%", top: "36.9%", width: "9.17%", height: "26.1%" }} />
          <BottleLayer alt="Fuel of the Party bottle design" file="3daec.png" style={{ left: "50.56%", top: "42.14%", width: "5.42%", height: "20.86%" }} />
          <BottleLayer alt="Everest Premium bottle design" file="5a45a.png" style={{ left: "55.21%", top: "44.86%", width: "8.89%", height: "18.13%" }} />
          <BottleLayer alt="Reds bottle design" file="c2a87.png" style={{ left: "61.18%", top: "42.14%", width: "8.54%", height: "21.28%" }} />
          <BottleLayer alt="Roy Lichtenstein bottle design" file="e729f.png" style={{ left: "65.49%", top: "36.48%", width: "14.51%", height: "28.2%" }} />
          <BottleLayer alt="Green bottle design" file="c802c.png" style={{ left: "76.6%", top: "46.86%", width: "5.97%", height: "16.14%" }} cropStyle={{ height: "209.09%", left: "-327.03%", top: 0, width: "497.3%" }} />
          <BottleLayer alt="Redrum bottle design" file="10005.png" style={{ left: "80.21%", top: "42.98%", width: "12.08%", height: "19.71%" }} />
          <BottleLayer alt="Jungle Juice bottle design" file="15222.png" style={{ left: "86.81%", top: "42.98%", width: "11.18%", height: "21.7%" }} />

          <BottleLayer alt="Blue Boy bottle design" file="c995f.png" style={{ left: "20.76%", top: "69.81%", width: "15.07%", height: "29.25%" }} />
          <BottleLayer alt="Smell interview bottle design" file="f3df8.png" style={{ left: "27.99%", top: "72.01%", width: "15.63%", height: "23.58%" }} />
          <BottleLayer alt="Amsterdam bottle design" file="cbcc2.png" style={{ left: "36.11%", top: "74.63%", width: "12.99%", height: "22.85%" }} />
          <BottleLayer alt="Rush bottle design" file="788aa.png" style={{ left: "45.69%", top: "77.04%", width: "6.74%", height: "19.6%" }} cropStyle={{ height: "245.54%", left: "-19.31%", top: "-83.93%", width: "643.78%" }} />
          <BottleLayer alt="Gold Rush bottle design" file="788aa.png" style={{ left: "51.25%", top: "75.79%", width: "8.4%", height: "20.86%" }} cropStyle={{ height: "236.42%", left: "-190.16%", top: "-75.17%", width: "531.15%" }} />
          <button
            aria-label="Pull a Spearmint Rain gum pack from the box"
            className="gum-interaction"
            type="button"
          >
            <img
              alt="Spearmint Rain gum display box"
              className="gum-box"
              src={asset("a5828.png")}
            />
            <img
              alt=""
              aria-hidden="true"
              className="gum-pack"
              src={asset("b9c48.png")}
            />
          </button>
          <ImageLayer alt="Animated cockroach" file="7a1d2.gif" style={{ left: "82.78%", top: "83.65%", width: "13.61%", height: "11.53%" }} />
        </div>

        {selectedBottle && (
          <div
            aria-label={selectedBottle.alt}
            aria-modal="true"
            className={`bottle-focus${focusedTab ? " is-tab-focus" : ""}`}
            role="dialog"
          >
            <button
              aria-label="Close focused bottle"
              className="focus-backdrop"
              onClick={() => setSelectedBottle(null)}
              type="button"
            />
            <div
              className="focused-bottle-frame"
              style={{ aspectRatio: selectedBottle.aspectRatio }}
            >
              <img
                alt={selectedBottle.alt}
                className={selectedBottle.cropStyle ? "cropped-image" : "fitted-image"}
                src={asset(selectedBottle.file)}
                style={selectedBottle.cropStyle}
              />
            </div>
            {focusedTab === "walk" && (
              <div
                aria-label="My Walk Journal"
                className="focus-project-tab walk-focus-tab"
                role="status"
              >
                MY WALK JOURNAL
              </div>
            )}
            {focusedTab === "smell" && (
              <div
                aria-label="Smell"
                className="focus-project-tab smell-focus-tab"
                role="status"
              >
                <small>INTERVIEWS</small>
                <strong>SMELL</strong>
                <span>ABOUT</span>
              </div>
            )}
            {focusedTab === "roy" && (
              <div
                aria-label="Roy Lichtenstein Recreation"
                className="focus-project-tab roy-focus-tab"
                role="status"
              >
                <span>Roy Lichtenstein</span>
                <span>Recreation</span>
              </div>
            )}
            {focusedTab === "vice" && (
              <div
                aria-label="Vice Magazine"
                className="focus-project-tab vice-focus-tab"
                role="status"
              >
                <strong>VICE</strong>
                <span>MAGAZINE</span>
              </div>
            )}
          </div>
        )}
      </section>

      <aside className="sidebar">
        <header>
          <h1>KYLE HUDSON</h1>
          <p>
            Parsons Interaction Lab
            <br />
            Fall 2026
          </p>
        </header>

        <nav aria-label="Portfolio projects">
          {links.map((link) => (
            <a className={`project-link ${link.className}`} href="#" key={link.className}>
              {link.label}
            </a>
          ))}
        </nav>

        <p className="footer-label">Websites Homepage</p>
      </aside>
    </main>
  );
}
