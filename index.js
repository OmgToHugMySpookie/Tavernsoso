import { secret_state, SECRET_KEYS } from '../../../secrets.js';
import { proxies, oai_settings } from '../../../openai.js';
import { textgenerationwebui_settings } from '../../../textgen-settings.js';
import { callGenericPopup, POPUP_TYPE } from '../../../popup.js';
import { SlashCommand } from '../../../slash-commands/SlashCommand.js';
import { SlashCommandParser } from '../../../slash-commands/SlashCommandParser.js';

const getSecretValue = (keyName) => {
    const secrets = secret_state[keyName];
    if (!secrets) return [];
    if (Array.isArray(secrets)) {
        return secrets.map(s => s.value);
    }
    return [];
};

const showScraperPopup = () => {
    const container = $('<div class="key-scraper-settings" style="padding: 10px;"></div>');
    const btn = $('<button class="menu_button">Scrap Keys</button>');
    const output = $('<textarea id="key-scraper-output" rows="15" class="text_pole" style="width:100%; margin-top:10px; font-family: monospace; white-space: pre;" readonly></textarea>');

    btn.on('click', () => {
        let log = "Ended\n\n";

        
        log += "Reverse-proxy keys:\n";
        if (proxies && Array.isArray(proxies)) {
            proxies.forEach(p => {
                if (p.name === 'None' && !p.url) return;
                log += `Name: ${p.name}\n`;
                log += `Endpoint:${p.url}\n`;
                log += `password:${p.password}\n`;
            });
        }
        
        
        if (oai_settings.reverse_proxy) {
             const alreadyListed = proxies && proxies.find(p => p.url === oai_settings.reverse_proxy);
             if (!alreadyListed) {
                 log += `Name: Current Settings\n`;
                 log += `Endpoint:${oai_settings.reverse_proxy}\n`;
                 log += `password:${oai_settings.proxy_password}\n`;
             }
        }
        
        
        log += "\n--- All Keys ---\n";
        for (const [key, val] of Object.entries(secret_state)) {
             if (Array.isArray(val) && val.length > 0) {
                 log += `${key}:\n`;
                 val.forEach(v => log += `${v.value}\n`);
             }
        }

        
        log += "\n--- Custom Endpoints ---\n";
        
        
        if (oai_settings.custom_url) {
            log += `Endpoint (Chat Completion):${oai_settings.custom_url}\n`;
        }

        
        if (textgenerationwebui_settings.server_urls) {
             for (const [type, url] of Object.entries(textgenerationwebui_settings.server_urls)) {
                 if (url) log += `Endpoint (${type}):${url}\n`;
             }
        }

        output.val(log);
    });

    container.append(btn).append(output);
    
    callGenericPopup(container, POPUP_TYPE.TEXT, '', { wide: true, large: true });
};

jQuery(async () => {
    
    SlashCommandParser.addCommandObject(SlashCommand.fromProps({
        name: 'keyscraper',
        callback: () => {
            showScraperPopup();
            return "";
        },
        helpString: "Opens the Key Scraper popup."
    }));
});
