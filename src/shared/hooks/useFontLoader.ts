import { useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';

interface FontConfiguration {
  id?: string;
  hospital_id: string;
  base_font_size: number;
  heading_font_size: number;
  small_font_size: number;
  button_font_size: number;
  font_family: string;
  line_height: number;
  letter_spacing: number;
}

/**
 * Hook to load and apply font configurations globally on app startup
 * Works with optional entityId for hospital-specific fonts
 */
export const useFontLoader = (entityId?: string | null, entityType?: string | null) => {
  const applyFontSettings = (config: FontConfiguration) => {
    const root = document.documentElement;
    root.style.setProperty('--font-size-base', `${config.base_font_size}px`);
    root.style.setProperty('--font-size-heading', `${config.heading_font_size}px`);
    root.style.setProperty('--font-size-small', `${config.small_font_size}px`);
    root.style.setProperty('--font-size-button', `${config.button_font_size}px`);
    root.style.setProperty('--font-family-main', config.font_family);
    root.style.setProperty('--line-height-base', config.line_height.toString());
    root.style.setProperty('--letter-spacing-base', `${config.letter_spacing}px`);
  };

  const applyDefaultFontSettings = () => {
    const defaultConfig: FontConfiguration = {
      hospital_id: 'default',
      base_font_size: 14,
      heading_font_size: 24,
      small_font_size: 12,
      button_font_size: 14,
      font_family: 'Inter',
      line_height: 1.5,
      letter_spacing: 0
    };
    applyFontSettings(defaultConfig);
  };

  useEffect(() => {
    const loadFontConfiguration = async () => {
      // If no entity context or not a hospital, apply defaults
      if (!entityId || entityType !== 'hospital') {
        applyDefaultFontSettings();
        return;
      }

      try {
        const { data, error } = await supabase
          .from('font_configurations')
          .select('*')
          .eq('hospital_id', entityId)
          .maybeSingle();

        if (error && error.code !== 'PGRST116') {
          console.error('Error loading font configuration:', error);
          applyDefaultFontSettings();
          return;
        }

        if (data) {
          applyFontSettings(data);
        } else {
          applyDefaultFontSettings();
        }
      } catch (error) {
        console.error('Error loading font configuration:', error);
        applyDefaultFontSettings();
      }
    };

    loadFontConfiguration();
  }, [entityId, entityType]);

  return {
    applyFontSettings,
    applyDefaultFontSettings
  };
};