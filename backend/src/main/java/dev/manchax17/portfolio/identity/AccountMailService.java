package dev.manchax17.portfolio.identity;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

/**
 * SMTP delivery for account emails. Configuration is environment-driven
 * (`MAIL_*`); when no host is configured the mailer logs instead of
 * sending, so local development and tests never depend on a real server.
 */
@Service
public class AccountMailService {

	private static final Logger log = LoggerFactory.getLogger(AccountMailService.class);

	private final JavaMailSender mailSender;

	@Value("${portfolio.mail.from:${MAIL_USERNAME:no-reply@portfolio.local}}")
	private String from;

	@Value("${portfolio.mail.enabled:true}")
	private boolean enabled;

	public AccountMailService(JavaMailSender mailSender) {
		this.mailSender = mailSender;
	}

	public void sendVerification(String to, String link) {
		String subject = "Verifica tu cuenta · Verify your account";
		String body = """
				Confirma tu correo/CONFIRM YOUR EMAIL
				Abre este enlace para activar tu cuenta del foro:
				%s

				Open this link to activate your forum account:
				%s

				Si no fuiste tú, ignora este correo.
				If this was not you, please ignore this email.
				""".formatted(link, link);
		send(to, subject, body);
	}

	public void sendPasswordReset(String to, String link) {
		String subject = "Restablece tu contraseña · Reset your password";
		String body = """
				Restablece tu contraseña/RESET YOUR PASSWORD
				Abre este enlace para crear una nueva contraseña:
				%s

				Open this link to set a new password:
				%s

				Si no pediste este cambio, ignora este correo: tu contraseña no cambiará.
				If you did not request this, ignore this email: your password will not change.
				""".formatted(link, link);
		send(to, subject, body);
	}

	private void send(String to, String subject, String body) {
		if (!enabled) {
			log.info("mail disabled; would send to {} subject={}", to, subject);
			return;
		}
		try {
			SimpleMailMessage message = new SimpleMailMessage();
			message.setFrom(from);
			message.setTo(to);
			message.setSubject(subject);
			message.setText(body);
			mailSender.send(message);
		} catch (RuntimeException ex) {
			// Never surface SMTP failures as account errors (enumeration-safe).
			log.warn("mail delivery failed to {}: {}", to, ex.getMessage());
		}
	}
}
