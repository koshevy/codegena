import type { ReactElement, ReactNode } from 'react';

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
  role: string;
}

export function AuthorCard({
  children,
  name,
  portraitSrc,
  role,
}: AuthorCardProps): ReactElement {
  return (
    <AuthorCardStyles>
      <div
        className={authorCardClasses.panel}
      >
        <div
          className={authorCardClasses.portrait}
        >
          <img
            alt={`Portrait of ${name}`}
            src={portraitSrc}
          />
        </div>
        <div
          className={authorCardClasses.text}
        >
          <p
            className={authorCardClasses.role}
          >
            {role}
          </p>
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
