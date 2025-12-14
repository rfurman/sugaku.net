// tailwind-class-switcher.js
// Switches between light and dark classes based on your Tailwind config

class TailwindClassSwitcher {
  constructor() {
    // Based on your tailwind.config.js - mapping light classes to dark classes
    this.classMappings = {
      // Button classes
      'bg-button-primary-bg': 'bg-dark-button-primary-bg',
      'text-button-primary-fg': 'text-dark-button-primary-fg',
      //'hover:bg-button-primary-hover': 'hover:bg-dark-button-primary-hover',
      'active:bg-button-primary-press': 'active:bg-dark-button-primary-press',
      //'bg-button-secondary-bg': 'bg-dark-button-secondary-bg',
      //'text-button-secondary-fg': 'text-dark-button-secondary-fg',

      // Card classes
      'bg-card-bg': 'bg-dark-card-bg',
      'bg-card-bg-nested': 'bg-dark-card-bg-nested',
      'border-card-stroke': 'border-dark-card-stroke',
      'border-card-stroke-nested': 'border-dark-card-stroke-nested',
      'border-card-stroke-selected': 'border-dark-card-stroke-selected',
      'text-card-text': 'text-dark-card-text',
      'text-card-title': 'text-dark-card-title',
      'text-card-icon': 'text-dark-card-icon',

      // Peer selector classes for floating labels
      'peer-focus:bg-card-bg-nested': 'peer-focus:bg-dark-card-bg-nested',
      'peer-[:not(:placeholder-shown)]:bg-card-bg-nested': 'peer-[:not(:placeholder-shown)]:bg-dark-card-bg-nested',

      // Section heading classes
      'text-section-title': 'text-dark-section-title',
      'text-section-header': 'text-dark-section-header',
      'text-section-subheader': 'text-dark-section-subheader',

      // Icon classes
      'bg-icon-bg': 'bg-dark-icon-bg',
      'text-icon-fg': 'text-dark-icon-fg',
      'bg-icon-bg-remove': 'bg-dark-icon-bg-remove',
      'text-icon-fg-remove': 'text-dark-icon-fg-remove',
      'bg-icon-bg-success': 'bg-dark-icon-bg-success',
      'text-icon-fg-success': 'text-dark-icon-fg-success',

      // Label classes
      'bg-label-first-bg': 'bg-dark-label-first-fg/40',
      'text-label-first-fg': 'text-dark-label-first-bg',
      'bg-label-second-bg': 'bg-dark-label-second-fg/40',
      'text-label-second-fg': 'text-dark-label-second-bg',
      'bg-label-third-bg': 'bg-dark-label-third-fg/40',
      'text-label-third-fg': 'text-dark-label-third-bg',

      // Other classes
      'text-color-nested': 'text-dark-color-nested',

      // Legacy compatibility classes
      'bg-primary': 'bg-dark-button-primary-bg',
      'bg-white': 'bg-dark-card-bg',
      'text-black': 'text-dark-section-title',
    };

    // Create reverse mapping for switching back to light mode
    this.reverseMappings = {};
    Object.entries(this.classMappings).forEach(([light, dark]) => {
      this.reverseMappings[dark] = light;
    });

    this.isInitialized = false;
    this.init();
  }

  init() {
    // Watch for theme changes
    this.observeThemeChanges();
    
    // Watch for new elements being added to DOM
    this.observeDOMChanges();
    
    // Force clean any existing problematic state first
    this.forceCleanTheme();
    
    // Apply initial theme
    this.applyCurrentTheme();
    
    this.isInitialized = true;
  }

  observeThemeChanges() {
    // Watch for changes to the document element's class and data-theme
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'attributes' && 
            (mutation.attributeName === 'class' || mutation.attributeName === 'data-theme')) {
          if (this.isInitialized) {
            this.applyCurrentTheme();
          }
        }
      });
    });

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme']
    });

    // Watch for storage changes (theme changes in other tabs)
    window.addEventListener('storage', (event) => {
      if (event.key === 'theme' && this.isInitialized) {
        setTimeout(() => this.applyCurrentTheme(), 10);
      }
    });

    // Watch for system theme changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => {
      if (this.isInitialized) {
        setTimeout(() => this.applyCurrentTheme(), 10);
      }
    });
  }

  observeDOMChanges() {
    // Watch for new elements being added to the DOM
    const observer = new MutationObserver((mutations) => {
      mutations.forEach((mutation) => {
        if (mutation.type === 'childList') {
          mutation.addedNodes.forEach((node) => {
            if (node.nodeType === Node.ELEMENT_NODE) {
              // Apply theme to new element and its children
              this.applyThemeToElement(node, this.isDarkMode());
              
              const childElements = node.querySelectorAll('*');
              childElements.forEach(child => {
                this.applyThemeToElement(child, this.isDarkMode());
              });
            }
          });
        }
      });
    });

    observer.observe(document.body, {
      childList: true,
      subtree: true
    });
  }

  isDarkMode() {
    // Check multiple ways to determine if we're in dark mode
    // Priority: data-theme attribute (DaisyUI) > class > storage > system preference
    const dataTheme = document.documentElement.getAttribute('data-theme');
    const hasClass = document.documentElement.classList.contains('dark');
    const storageTheme = localStorage.getItem('theme');
    const systemPrefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;

    // DaisyUI data-theme takes priority
    if (dataTheme === 'dark') return true;
    if (dataTheme === 'light') return false;
    
    // Fall back to other methods
    if (storageTheme === 'dark') return true;
    if (storageTheme === 'light') return false;
    if (storageTheme === 'system' && systemPrefersDark) return true;
    if (hasClass) return true;

    return false;
  }

  applyCurrentTheme() {
    const isDark = this.isDarkMode();
    const allElements = document.querySelectorAll('*');

    allElements.forEach(element => {
      this.applyThemeToElement(element, isDark);
    });
    
    // Force a reflow to ensure all styles are applied
    document.documentElement.offsetHeight;
  }

  applyThemeToElement(element, isDark) {
    const classList = Array.from(element.classList);
    let hasChanges = false;

    // Process each class in the element's classList
    classList.forEach(className => {
      if (isDark) {
        // Switch from light to dark
        if (this.classMappings[className]) {
          element.classList.remove(className);
          element.classList.add(this.classMappings[className]);
          hasChanges = true;
        }
      } else {
        // Switch from dark to light
        if (this.reverseMappings[className]) {
          element.classList.remove(className);
          element.classList.add(this.reverseMappings[className]);
          hasChanges = true;
        }
      }
    });

    // Additional cleanup: ensure no conflicting classes remain
    if (!isDark) {
      // When switching to light mode, also remove any dark classes that might be lingering
      const darkClassesToRemove = Object.values(this.classMappings).filter(darkClass => 
        element.classList.contains(darkClass)
      );
      
      darkClassesToRemove.forEach(darkClass => {
        if (element.classList.contains(darkClass)) {
          element.classList.remove(darkClass);
          // Add back the light equivalent if it's not already there
          const lightClass = this.reverseMappings[darkClass];
          if (lightClass && !element.classList.contains(lightClass)) {
            element.classList.add(lightClass);
            hasChanges = true;
          }
        }
      });
    }

    return hasChanges;
  }

  // Public methods for debugging and customization
  addMapping(lightClass, darkClass) {
    this.classMappings[lightClass] = darkClass;
    this.reverseMappings[darkClass] = lightClass;
    this.applyCurrentTheme();
  }

  removeMapping(lightClass) {
    const darkClass = this.classMappings[lightClass];
    if (darkClass) {
      delete this.classMappings[lightClass];
      delete this.reverseMappings[darkClass];
      this.applyCurrentTheme();
    }
  }

  refresh() {
    this.applyCurrentTheme();
  }

  getMappings() {
    return {
      lightToDark: this.classMappings,
      darkToLight: this.reverseMappings
    };
  }


  // Force clean all elements
  forceCleanTheme() {
    const isDark = this.isDarkMode();
    
    const allElements = document.querySelectorAll('*');
    allElements.forEach(element => {
      const classList = Array.from(element.classList);
      
      // Remove all theme-related classes first
      classList.forEach(className => {
        if (this.classMappings[className] || this.reverseMappings[className]) {
          element.classList.remove(className);
        }
      });
      
      // Then add back the correct classes for current mode
      classList.forEach(className => {
        if (isDark && this.classMappings[className]) {
          element.classList.add(this.classMappings[className]);
        } else if (!isDark && this.reverseMappings[className]) {
          element.classList.add(this.reverseMappings[className]);
        } else if (this.classMappings[className] || this.reverseMappings[className]) {
          // This is a theme class for the current mode
          element.classList.add(className);
        }
      });
    });
  }

}

// Auto-initialize when DOM is ready
function initTailwindClassSwitcher() {
  if (window.tailwindClassSwitcher) {
    return; // Already initialized
  }

  window.tailwindClassSwitcher = new TailwindClassSwitcher();
}

// Initialize when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTailwindClassSwitcher);
} else {
  initTailwindClassSwitcher();
}

// Make it globally available for debugging
window.initTailwindClassSwitcher = initTailwindClassSwitcher;