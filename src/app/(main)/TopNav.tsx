'use client';
import { Button, Icon, Row, useTheme } from '@umami/react-zen';
import { useNavigation } from '@/components/hooks';
import { Minus, Moon, Sun } from '@/components/icons';
import { BoardSelect } from '@/components/input/BoardSelect';
import { LinkSelect } from '@/components/input/LinkSelect';
import { PixelSelect } from '@/components/input/PixelSelect';
import { TeamsButton } from '@/components/input/TeamsButton';
import { WebsiteSelect } from '@/components/input/WebsiteSelect';

export function TopNav() {
  const { websiteId, linkId, pixelId, boardId, teamId, router, renderUrl } = useNavigation();
  const { theme, setTheme } = useTheme();

  const navigateToEntity = (basePath: string, value: string | number | null) => {
    if (value === null || value === undefined || value === '') {
      return;
    }

    router.push(renderUrl(`${basePath}/${value}`, false));
  };

  const handleWebsiteChange = (value: string | number | null) => {
    navigateToEntity('/websites', value);
  };

  const handleLinkChange = (value: string | number | null) => {
    navigateToEntity('/links', value);
  };

  const handlePixelChange = (value: string | number | null) => {
    navigateToEntity('/pixels', value);
  };

  const handleBoardChange = (value: string | number | null) => {
    navigateToEntity('/boards', value);
  };

  return (
    <Row
      position="sticky"
      top="0"
      alignItems="center"
      justifyContent="flex-start"
      paddingY="2"
      paddingX="3"
      paddingRight="5"
      width="100%"
      zIndex={100}
      backgroundColor="surface-raised"
      style={{
        borderBottom: '1px solid color-mix(in srgb, var(--zen-fg) 8%, transparent)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <Row alignItems="center" style={{ minWidth: 0 }}>
        <Row display={{ base: 'none', lg: 'flex' }}>
          <TeamsButton />
        </Row>
        {(websiteId || linkId || pixelId || boardId) && (
          <>
            <Row display={{ base: 'none', lg: 'flex' }}>
              <Icon
                size="sm"
                color="muted"
                rotate={90}
                style={{ opacity: 0.7, margin: '0 6px' }}
              >
                <Minus />
              </Icon>
            </Row>
            {websiteId && (
              <Row display={{ base: 'none', md: 'flex' }}>
                <WebsiteSelect
                  websiteId={websiteId}
                  teamId={teamId}
                  includeTeams={!teamId}
                  onChange={handleWebsiteChange}
                  buttonProps={{
                    style: { minWidth: 200, maxWidth: 200 },
                  }}
                />
              </Row>
            )}
            {linkId && (
              <LinkSelect
                linkId={linkId}
                teamId={teamId}
                onChange={handleLinkChange}
                buttonProps={{
                  className:
                    'border-transparent bg-transparent shadow-none hover:border-transparent hover:bg-interactive active:bg-interactive-hover',
                  style: { minHeight: 40, minWidth: 200, maxWidth: 200 },
                }}
              />
            )}
            {pixelId && (
              <PixelSelect
                pixelId={pixelId}
                teamId={teamId}
                onChange={handlePixelChange}
                buttonProps={{
                  className:
                    'border-transparent bg-transparent shadow-none hover:border-transparent hover:bg-interactive active:bg-interactive-hover',
                  style: { minHeight: 40, minWidth: 200, maxWidth: 200 },
                }}
              />
            )}
            {boardId && (
              <BoardSelect
                boardId={boardId}
                teamId={teamId}
                onChange={handleBoardChange}
                buttonProps={{
                  className:
                    'border-transparent bg-transparent shadow-none hover:border-transparent hover:bg-interactive active:bg-interactive-hover',
                  style: { minHeight: 40, minWidth: 200, maxWidth: 200 },
                }}
              />
            )}
          </>
        )}
      </Row>
      <Row marginLeft="auto" paddingRight={{ base: '1', md: '0' }}>
        <Button
          aria-label={theme === 'light' ? 'Switch to dark theme' : 'Switch to light theme'}
          variant="quiet"
          size="sm"
          onPress={() => setTheme(theme === 'light' ? 'dark' : 'light')}
        >
          <Icon>{theme === 'light' ? <Moon /> : <Sun />}</Icon>
        </Button>
      </Row>
      <div
        style={{
          position: 'absolute',
          bottom: -16,
          left: 0,
          right: 0,
          height: 16,
          background: 'linear-gradient(to bottom, var(--zen-surface-raised), transparent)',
          pointerEvents: 'none',
        }}
      />
    </Row>
  );
}
