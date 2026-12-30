import type { CookieConsent } from '@codegena/ui-analytics/use-consent';
import { faker } from '@faker-js/faker';
import type { Meta, StoryObj } from '@storybook/react';
import { type ReactElement, useState } from 'react';

import { WeUseCookies } from './we-use-cookies';
import { WeUseCookiesNotice } from './we-use-cookies-notice';
import type { WeUseCookiesProps } from './we-use-cookies.props';

type CookieNoticeStoryArgs = WeUseCookiesProps & { instanceKey: string };

function CookieNoticeExample(props: WeUseCookiesProps): ReactElement {
  const [consent, setConsent] = useState<CookieConsent | null>(null);

  return (
    <>
      <p
        aria-label="Current cookie choice"
        role="status"
      >
        {consent ?? 'No decision'}
      </p>
      <WeUseCookiesNotice
        {...props}
        consent={consent}
        onChoice={setConsent}
      />
    </>
  );
}

const meta = {
  argTypes: {
    instanceKey: { control: false, table: { disable: true } },
  },
  args: {
    privacyPolicyHref: '#privacy',
    repoLink: 'https://github.com/koshevy/codegena',
  },
  component: WeUseCookies,
  render: ({ instanceKey, ...args }) => (
    <CookieNoticeExample
      {...args}
      key={instanceKey}
    />
  ),
  title: 'Codegena/Unified UI/We Use Cookies',
} satisfies Meta<CookieNoticeStoryArgs>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Notice: Story = {
  args: { instanceKey: faker.string.uuid() },
};

export const CustomExit: Story = {
  args: {
    instanceKey: faker.string.uuid(),
    rickNRollLink: '#leave',
  },
};

export const Dark: Story = {
  args: { instanceKey: faker.string.uuid() },
  parameters: { codegenaTheme: 'dark' },
};
