import type { CSSProperties, ReactElement, ReactNode } from 'react';

import { authorCardClasses, AuthorCardStyles } from './author-card.styles';

export interface AuthorCardProps {
  /**
   * The text about the author.
   */
  children: ReactNode;
  name: string;
  /**
   * A cut-out portrait with a white sticker outline and a transparent background.
   */
  portraitSrc: string;
}

export function AuthorCard({
  children,
  name,
  portraitSrc,
}: AuthorCardProps): ReactElement {
  const portraitStyle: CSSProperties & { '--author-card-portrait': string } = {
    '--author-card-portrait': `url(${JSON.stringify(portraitSrc)})`,
  };

  return (
    <AuthorCardStyles>
      <div
        className={authorCardClasses.panel}
      >
        <div
          className={authorCardClasses.portrait}
        >
          <div
            className={authorCardClasses.sticker}
            style={portraitStyle}
          >
            <span
              aria-hidden
              className={authorCardClasses.echo}
              data-tone="secondary"
            />
            <span
              aria-hidden
              className={authorCardClasses.echo}
              data-tone="primary"
            />
            <span
              aria-hidden
              className={authorCardClasses.echo}
              data-tone="info"
            />
            <img
              alt={`Portrait of ${name}`}
              src={portraitSrc}
            />
          </div>
        </div>
        <div
          className={authorCardClasses.text}
        >
          <h3
            className={authorCardClasses.name}
          >
            {name}
          </h3>
          {children}
        </div>
      </div>
    </AuthorCardStyles>
  );
}
