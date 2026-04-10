package com.cyberork.securityorchestration.domain.integration;

import com.cyberork.securityorchestration.config.CryptoProperties;
import org.springframework.security.crypto.encrypt.Encryptors;
import org.springframework.security.crypto.encrypt.TextEncryptor;
import org.springframework.stereotype.Service;

@Service
public class CryptoService {

    private final TextEncryptor textEncryptor;

    public CryptoService(CryptoProperties cryptoProperties) {
        this.textEncryptor = Encryptors.text(cryptoProperties.getPassword(), cryptoProperties.getSalt());
    }

    public String encrypt(String value) {
        return textEncryptor.encrypt(value);
    }

    public String decrypt(String value) {
        return textEncryptor.decrypt(value);
    }

    public String mask(String value) {
        if (value == null || value.isBlank()) {
            return "";
        }
        if (value.length() <= 4) {
            return "*".repeat(value.length());
        }
        return "*".repeat(value.length() - 4) + value.substring(value.length() - 4);
    }
}
