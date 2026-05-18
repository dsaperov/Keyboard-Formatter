import { App, Editor, MarkdownView, MarkdownFileInfo, Modal, Notice, Plugin, PluginSettingTab, Setting } from 'obsidian';

interface KeyboardFormatterSettings {
    lightBgColor: string;
    lightTextColor: string;
    darkBgColor: string;
    darkTextColor: string;
}

const DEFAULT_SETTINGS: KeyboardFormatterSettings = {
    lightBgColor: '#e3e6e8',
    lightTextColor: '#333',
    darkBgColor: '#30363d',
    darkTextColor: '#f0f0f0'
}

export default class KeyboardFormatter extends Plugin {
    settings: KeyboardFormatterSettings;

    async onload() {
        await this.loadSettings();
        
        // Add the custom document class and apply color variables
        document.body.addClass('fkt-plugin-active');
        this.applyCSSVariables();
        
        // Add custom keyboard shortcut
        this.addCommand({
            id: 'format-keyboard-text',
            name: 'Format keyboard text.',
            editorCallback: (editor: Editor, ctx: MarkdownView | MarkdownFileInfo) => {
                if (ctx instanceof MarkdownView) {
                    this.formatText(editor);
                }
            }
        });

        // Add settings tab
        this.addSettingTab(new KeyboardFormatterSettingTab(this.app, this));
    }

    async onunload() {
        // Remove the custom document class
        document.body.removeClass('fkt-plugin-active');
        this.removeCSSVariables();
    }

    async loadSettings() {
        this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
    }

    async saveSettings() {
        await this.saveData(this.settings);
        this.applyCSSVariables(); // Reapply CSS variables when settings change
    }

    applyCSSVariables() {
        // Set CSS custom properties for the colors
        document.documentElement.style.setProperty('--fkt-light-bg-color', this.settings.lightBgColor);
        document.documentElement.style.setProperty('--fkt-light-text-color', this.settings.lightTextColor);
        document.documentElement.style.setProperty('--fkt-dark-bg-color', this.settings.darkBgColor);
        document.documentElement.style.setProperty('--fkt-dark-text-color', this.settings.darkTextColor);
    }

    removeCSSVariables() {
        // Remove CSS custom properties
        document.documentElement.style.removeProperty('--fkt-light-bg-color');
        document.documentElement.style.removeProperty('--fkt-light-text-color');
        document.documentElement.style.removeProperty('--fkt-dark-bg-color');
        document.documentElement.style.removeProperty('--fkt-dark-text-color');
    }

    formatText(editor: Editor) {
        const selection = editor.getSelection();
        const words = selection.match(/\S+/g) || [];
        
        editor.replaceSelection(words.map(word => `<kbd>${word}</kbd>`).join(" + "));
    }
}

class KeyboardFormatterSettingTab extends PluginSettingTab {
    plugin: KeyboardFormatter;

    constructor(app: App, plugin: KeyboardFormatter) {
        super(app, plugin);
        this.plugin = plugin;
    }

    display(): void {
        const {containerEl} = this;

        containerEl.empty();

        // Preview section
        const previewContainer = containerEl.createEl('div', {cls: 'fkt-preview-container'});
        new Setting(previewContainer).setName('Preview').setHeading();
        
        const previewsWrapper = previewContainer.createEl('div', {cls: 'fkt-previews-wrapper'});
        
        // Light theme preview
        const lightPreview = previewsWrapper.createEl('div', {cls: 'fkt-preview-section fkt-light-preview'});
        lightPreview.createEl('div', {text: 'Light theme', cls: 'fkt-preview-label'});
        const lightPreviewContent = lightPreview.createEl('div', {cls: 'fkt-preview-content'});
        
        const lightCtrlKbd = lightPreviewContent.createEl('kbd', {cls: 'fkt-preview-kbd'});
        lightCtrlKbd.textContent = 'Ctrl';
        lightPreviewContent.appendText(' + ');
        lightPreviewContent.createEl('kbd', {cls: 'fkt-preview-kbd', text: 'S'});
        
        // Dark theme preview
        const darkPreview = previewsWrapper.createEl('div', {cls: 'fkt-preview-section fkt-dark-preview'});
        darkPreview.createEl('div', {text: 'Dark theme', cls: 'fkt-preview-label'});
        const darkPreviewContent = darkPreview.createEl('div', {cls: 'fkt-preview-content'});
        
        const darkCtrlKbd = darkPreviewContent.createEl('kbd', {cls: 'fkt-preview-kbd'});
        darkCtrlKbd.textContent = 'Ctrl';
        darkPreviewContent.appendText(' + ');
        darkPreviewContent.createEl('kbd', {cls: 'fkt-preview-kbd', text: 'S'});

        // Update preview colors
        this.updatePreviewColors();

        // Light theme settings
        new Setting(containerEl).setName('Light theme colors').setHeading();

        new Setting(containerEl)
            .setName('Background color')
            .setDesc('Background color for kbd elements in light theme')
            .addColorPicker(colorPicker => {
                colorPicker.setValue(this.plugin.settings.lightBgColor);
                
                colorPicker.onChange(async (value) => {
                    this.plugin.settings.lightBgColor = value;
                    this.updatePreviewColors();
                    await this.plugin.saveSettings();
                });
            });

        new Setting(containerEl)
            .setName('Text color')
            .setDesc('Text color for kbd elements in light theme')
            .addColorPicker(colorPicker => colorPicker
                .setValue(this.plugin.settings.lightTextColor)
                .onChange(async (value) => {
                    this.plugin.settings.lightTextColor = value;
                    this.updatePreviewColors();
                    await this.plugin.saveSettings();
                }));

        // Dark theme settings
        new Setting(containerEl).setName('Dark theme colors').setHeading();

        new Setting(containerEl)
            .setName('Background color')
            .setDesc('Background color for kbd elements in dark theme')
            .addColorPicker(colorPicker => colorPicker
                .setValue(this.plugin.settings.darkBgColor)
                .onChange(async (value) => {
                    this.plugin.settings.darkBgColor = value;
                    this.updatePreviewColors();
                    await this.plugin.saveSettings();
                }));

        new Setting(containerEl)
            .setName('Text color')
            .setDesc('Text color for kbd elements in dark theme')
            .addColorPicker(colorPicker => colorPicker
                .setValue(this.plugin.settings.darkTextColor)
                .onChange(async (value) => {
                    this.plugin.settings.darkTextColor = value;
                    this.updatePreviewColors();
                    await this.plugin.saveSettings();
                }));

        // Reset button
        new Setting(containerEl)
            .setName('Reset to defaults')
            .setDesc('Reset all colors to default values')
            .addButton(button => button
                .setButtonText('Reset')
                .onClick(async () => {
                    this.plugin.settings = Object.assign({}, DEFAULT_SETTINGS);
                    await this.plugin.saveSettings();
                    this.display(); // Refresh the settings display
                }));
    }

    updatePreviewColors() {
        // Update CSS custom properties for preview colors
        document.documentElement.style.setProperty('--fkt-preview-light-bg', this.plugin.settings.lightBgColor);
        document.documentElement.style.setProperty('--fkt-preview-light-text', this.plugin.settings.lightTextColor);
        document.documentElement.style.setProperty('--fkt-preview-dark-bg', this.plugin.settings.darkBgColor);
        document.documentElement.style.setProperty('--fkt-preview-dark-text', this.plugin.settings.darkTextColor);
    }
}