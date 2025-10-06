"use client"

import type React from "react"
import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"
import { useLanguage } from "@/lib/language-context"
import { Mail, MessageSquare, Clock, HelpCircle } from "lucide-react"

export function ContactForm() {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const { toast } = useToast()
  const { t } = useLanguage()

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsSubmitting(true)

    // Simulate form submission
    await new Promise((resolve) => setTimeout(resolve, 1500))

    toast({
      title: t("contact.successMessage"),
      description: t("contact.responseTimeDescription"),
    })

    setIsSubmitting(false)
    ;(e.target as HTMLFormElement).reset()
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-slate-50 to-slate-100">
      {/* Header */}
      <header className="flex items-center justify-between p-6 border-b border-slate-200 bg-white">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 bg-purple-600 rounded-xl flex items-center justify-center text-2xl">🏆</div>
          <span className="text-2xl font-bold text-slate-900">EduBattle</span>
        </div>
        <Button variant="outline" onClick={() => (window.location.href = "/")}>
          {t("common.back")}
        </Button>
      </header>

      <div className="container mx-auto px-6 py-12">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-slate-900 mb-4 text-balance">{t("contact.title")}</h1>
          <p className="text-xl text-slate-600 max-w-2xl mx-auto text-pretty">{t("contact.description")}</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 max-w-6xl mx-auto">
          {/* Contact Information - Left Column */}
          <div className="space-y-6">
            <Card className="border-purple-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-purple-600">
                  <Mail className="h-5 w-5" />
                  {t("contact.email")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <a
                  href="mailto:support@edubattle.com"
                  className="text-slate-900 hover:text-purple-600 font-medium transition-colors"
                >
                  support@edubattle.com
                </a>
              </CardContent>
            </Card>

            <Card className="border-blue-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-blue-600">
                  <MessageSquare className="h-5 w-5" />
                  {t("contact.socialMedia")}
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                <a href="#" className="block text-slate-600 hover:text-blue-600 transition-colors">
                  Twitter: @edubattle
                </a>
                <a href="#" className="block text-slate-600 hover:text-blue-600 transition-colors">
                  Instagram: @edubattle
                </a>
                <a href="#" className="block text-slate-600 hover:text-blue-600 transition-colors">
                  Facebook: /edubattle
                </a>
              </CardContent>
            </Card>

            <Card className="border-green-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-green-600">
                  <Clock className="h-5 w-5" />
                  {t("contact.responseTime")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600">{t("contact.responseTimeDescription")}</p>
              </CardContent>
            </Card>

            <Card className="border-yellow-200 bg-white shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-yellow-600">
                  <HelpCircle className="h-5 w-5" />
                  {t("contact.faqTitle")}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-slate-600 text-sm mb-3">{t("contact.faqDescription")}</p>
                <Button variant="outline" size="sm" className="w-full bg-transparent">
                  {t("contact.viewFaq")}
                </Button>
              </CardContent>
            </Card>
          </div>

          {/* Contact Form - Right Column (spans 2 columns) */}
          <Card className="lg:col-span-2 bg-white shadow-lg border-slate-200">
            <CardHeader>
              <CardTitle className="text-2xl text-slate-900">{t("contact.formTitle")}</CardTitle>
              <CardDescription className="text-base">{t("contact.formDescription")}</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-slate-700 font-medium">
                      {t("contact.name")}
                    </Label>
                    <Input
                      id="name"
                      name="name"
                      placeholder={t("contact.namePlaceholder")}
                      required
                      disabled={isSubmitting}
                      className="border-slate-300 focus:border-purple-500"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-slate-700 font-medium">
                      {t("contact.emailLabel")}
                    </Label>
                    <Input
                      id="email"
                      name="email"
                      type="email"
                      placeholder={t("contact.emailPlaceholder")}
                      required
                      disabled={isSubmitting}
                      className="border-slate-300 focus:border-purple-500"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="subject" className="text-slate-700 font-medium">
                    {t("contact.subject")}
                  </Label>
                  <Select name="subject" disabled={isSubmitting}>
                    <SelectTrigger className="border-slate-300 focus:border-purple-500">
                      <SelectValue placeholder={t("contact.selectSubject")} />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="general">{t("contact.generalInquiry")}</SelectItem>
                      <SelectItem value="technical">{t("contact.technicalSupport")}</SelectItem>
                      <SelectItem value="billing">{t("contact.billing")}</SelectItem>
                      <SelectItem value="feedback">{t("contact.feedback")}</SelectItem>
                      <SelectItem value="partnership">{t("contact.partnership")}</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="message" className="text-slate-700 font-medium">
                    {t("contact.message")}
                  </Label>
                  <Textarea
                    id="message"
                    name="message"
                    placeholder={t("contact.messagePlaceholder")}
                    rows={6}
                    required
                    disabled={isSubmitting}
                    className="resize-none border-slate-300 focus:border-purple-500"
                  />
                </div>

                <div className="space-y-4">
                  <Button
                    type="submit"
                    className="w-full bg-purple-600 hover:bg-purple-700 text-white font-medium py-6 text-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? t("contact.sending") : t("contact.sendMessage")}
                  </Button>

                  <p className="text-xs text-slate-500 text-center">{t("contact.privacyNote")}</p>
                </div>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
