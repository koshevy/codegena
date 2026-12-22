import type BlogAuthor from '@docusaurus/theme-classic/lib/theme/Blog/Components/Author';
import DefaultIcon from '@docusaurus/theme-classic/lib/theme/Icon/Socials/Default';
import LinkedIn from '@docusaurus/theme-classic/lib/theme/Icon/Socials/LinkedIn';
import X from '@docusaurus/theme-classic/lib/theme/Icon/Socials/X';
import IconButton from '@mui/material/IconButton';
import Stack from '@mui/material/Stack';
import type { ComponentProps, ReactElement } from 'react';

const networks = new Map([
  ['x', { Icon: X, label: 'X' }],
  ['linkedin', { Icon: LinkedIn, label: 'LinkedIn' }],
]);

export function BlogAuthorSocials({
  author,
}: Pick<ComponentProps<typeof BlogAuthor>, 'author'>): ReactElement | null {
  const profiles = Object.entries(author.socials ?? {});

  if (!profiles.length) {
    return null;
  }

  const renderedLinks = profiles.map(([platform, href]) => {
    const { Icon, label } = networks.get(platform) ?? {
      Icon: DefaultIcon,
      label: platform,
    };

    const fill = Icon === DefaultIcon ? 'none' : 'currentColor';
    const name = author.name ? `${author.name} on ${label}` : label;

    return (
      <IconButton
        aria-label={name}
        href={href}
        key={platform}
        rel="noopener noreferrer"
        target="_blank"
        title={label}
      >
        <Icon
          aria-hidden
          fill={fill}
        />
      </IconButton>
    );
  });

  return (
    <Stack
      direction="row"
      spacing={0.5}
    >
      {renderedLinks}
    </Stack>
  );
}
