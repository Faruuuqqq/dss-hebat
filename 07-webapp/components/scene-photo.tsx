'use client';
import { useState } from 'react';
import { ImagePlus } from 'lucide-react';
export function ScenePhoto({ file, label, caption }: {
  file: string;
  label: string;
  caption: string;
}) {
  const [loaded, setLoaded] = useState(false), [failed, setFailed] = useState(false);
  return <figure className="scene-photo32">
    <div className="scene-image32">
      {!loaded && <div className="scene-placeholder32">
        <ImagePlus size={34} strokeWidth={1.3} />
        <span>
          {label}
        </span>
        <small>Ruang foto lapangan</small>
      </div>}
      {!failed && <img
        src={`/scenery/${file}`}
        alt={label + ' di Jatinangor'}
        loading="lazy"
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        className={loaded ? 'is-loaded32' : ''}
      />}
    </div>
    <figcaption>
      <p className="kicker">
        {caption}
      </p>
      <h3>
        {label}
      </h3>
    </figcaption>
  </figure>;
}
