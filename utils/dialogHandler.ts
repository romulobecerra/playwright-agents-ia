import { type Dialog, type Page } from '@playwright/test';

/**
 * Accepts browser dialogs during a test flow.
 * Prompt dialogs are dismissed to avoid submitting an unintended value.
 * @param page - Playwright page whose dialogs should be handled
 * @returns Function that removes the dialog handler
 */
export async function autoAcceptDialogs(page: Page): Promise<() => Promise<void>> {
  const handleDialog = async (dialog: Dialog): Promise<void> => {
    if (dialog.type() === 'prompt') {
      await dialog.dismiss();
      return;
    }

    await dialog.accept();
  };

  page.on('dialog', handleDialog);

  const installActionModalHandler = (): void => {
    const currentWindow = window as Window & {
      __angelfireAutoConfirmObserver?: MutationObserver;
    };
    if (currentWindow.__angelfireAutoConfirmObserver) {
      return;
    }

    let handlingConfirmation = false;
    const observer = new MutationObserver(() => {
      const modal = document.querySelector<HTMLElement>('#actionModal');
      if (!modal || modal.classList.contains('hidden')) {
        handlingConfirmation = false;
        return;
      }
      if (handlingConfirmation) {
        return;
      }

      const confirmationButton = Array.from(modal.querySelectorAll('button')).find(
        button => ['Confirmar', 'Entendido'].includes(button.textContent?.trim() ?? ''),
      );
      if (confirmationButton && !confirmationButton.disabled) {
        handlingConfirmation = true;
        confirmationButton.click();
      }
    });

    observer.observe(document, { attributes: true, childList: true, subtree: true });
    currentWindow.__angelfireAutoConfirmObserver = observer;
  };

  try {
    await page.addInitScript(installActionModalHandler);
    await page.evaluate(installActionModalHandler);
  } catch (error) {
    page.off('dialog', handleDialog);
    throw error;
  }

  return async () => {
    page.off('dialog', handleDialog);
    if (!page.isClosed()) {
      await page.evaluate(() => {
        const currentWindow = window as Window & {
          __angelfireAutoConfirmObserver?: MutationObserver;
        };
        currentWindow.__angelfireAutoConfirmObserver?.disconnect();
        delete currentWindow.__angelfireAutoConfirmObserver;
      });
    }
  };
}
