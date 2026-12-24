import {
  AbstractNotificationProviderService,
  MedusaError,
} from "@medusajs/framework/utils"
import type {
  Logger,
  ProviderSendNotificationDTO,
  ProviderSendNotificationResultsDTO,
} from "@medusajs/framework/types"
import nodemailer from "nodemailer"
import type { Transporter } from "nodemailer"
import { renderEmail } from "./templates"

export type SmtpOptions = {
  host: string
  port?: number
  user?: string
  pass?: string
  /** e.g. 'Ooncraft <you@gmail.com>'. Must be a sender verified at your SMTP provider (Brevo). */
  from: string
}

/**
 * Notification provider that sends e-mail over plain SMTP (works with Brevo, Gmail, ...).
 * Registered in medusa-config.ts only when SMTP_HOST is set.
 */
class SmtpNotificationProviderService extends AbstractNotificationProviderService {
  static identifier = "smtp"

  protected options_: SmtpOptions
  protected logger_: Logger
  protected transporter_: Transporter

  constructor({ logger }: { logger: Logger }, options: SmtpOptions) {
    super()
    this.logger_ = logger
    this.options_ = options
    const port = Number(options.port) || 587
    this.transporter_ = nodemailer.createTransport({
      host: options.host,
      port,
      secure: port === 465, // 465 = implicit TLS; 587/2525 upgrade with STARTTLS
      auth: options.user ? { user: options.user, pass: options.pass } : undefined,
      connectionTimeout: 15_000,
      greetingTimeout: 15_000,
      socketTimeout: 30_000,
    })
  }

  static validateOptions(options: Record<string, unknown>) {
    if (!options.host) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "SMTP provider: `host` is required")
    }
    if (!options.from) {
      throw new MedusaError(MedusaError.Types.INVALID_DATA, "SMTP provider: `from` is required")
    }
  }

  async send(
    notification: ProviderSendNotificationDTO
  ): Promise<ProviderSendNotificationResultsDTO> {
    const data = (notification.data ?? {}) as Record<string, any>
    const { subject, html, text } = renderEmail(notification.template, data)

    try {
      const info = await this.transporter_.sendMail({
        from: this.options_.from,
        to: notification.to,
        replyTo: typeof data.replyTo === "string" && data.replyTo ? data.replyTo : undefined,
        subject,
        html,
        text,
      })
      this.logger_.info(`SMTP: sent "${notification.template}" to ${notification.to} (${info.messageId})`)
      return { id: info.messageId }
    } catch (e: any) {
      this.logger_.error(`SMTP: failed to send "${notification.template}" to ${notification.to}: ${e?.message}`)
      throw new MedusaError(MedusaError.Types.UNEXPECTED_STATE, `Email could not be sent: ${e?.message}`)
    }
  }
}

export default SmtpNotificationProviderService
