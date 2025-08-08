import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ArrowLeft, ArrowRight, Star, Bot, Shield } from "lucide-react";
import { configSchema, type ConfigData } from "@shared/schema";

interface ConfigurationStepProps {
  onSubmit: (configData: ConfigData) => void;
  onBack: () => void;
  isLoading: boolean;
}

export default function ConfigurationStep({
  onSubmit,
  onBack,
  isLoading,
}: ConfigurationStepProps) {
  const form = useForm<ConfigData>({
    resolver: zodResolver(configSchema),
    defaultValues: {
      SESSION_ID: "",
      STICKER_NAME: "EDITH-MD",
      OWNER_NAME: "Bandaheali",
      OWNER_NUMBER: "923253617422",
      MENU_IMAGE_URL: "https://i.ibb.co/8L2PmKPC/edith-md.jpg",
      PREFIX: ".",
      MODE: "public",
      ALWAYS_ONLINE: false,
      AUTO_VOICE: false,
      AUTO_REPLY: false,
      AUTO_STICKER: false,
      AUTO_STATUS_SEEN: true,
      AUTO_STATUS_REACT: true,
      AUTO_STATUS_REPLY: false,
      AUTO_STATUS_MSG: "*Sᴇᴇɴ Yᴏᴜʀ Sᴛᴀᴛᴜs Jᴜsᴛ Nᴏᴡ - EDITH-MD 🤖*",
      BOT_NAME: "EDITH-MD",
      DELETE_LINK: false,
      ANTI_LINK: false,
      ADMIN_EVENTS: false,
      WELCOME: false,
      ANTI_CALL: false,
      ANTI_BAD_WORD: false,
      AUTO_RECORDING: false,
      AUTO_TYPING: false,
      AUTO_REACT: false,
      CUSTOM_REACT: false,
      CUSTOM_REACT_EMOJIS: "💝,💖,💗,❤️‍🩹,❤️,🧡,💛,💚,💙,💜,🤎,🖤,🤍",
      ANTI_DEL_PATH: "inbox",
      ANTI_DELETE: false,
      READ_MESSAGE: false,
    },
  });

  const handleSubmit = (data: ConfigData) => {
    onSubmit(data);
  };

  const autoFeatures = [
    { key: "ALWAYS_ONLINE", label: "Always Online", description: "Keep bot always online" },
    { key: "AUTO_VOICE", label: "Auto Voice", description: "Automatic voice replies" },
    { key: "AUTO_REPLY", label: "Auto Reply", description: "Automatic message replies" },
    { key: "AUTO_STICKER", label: "Auto Sticker", description: "Automatic sticker replies" },
    { key: "AUTO_STATUS_SEEN", label: "Status Seen", description: "Auto-view statuses" },
    { key: "AUTO_STATUS_REACT", label: "Status React", description: "Auto-react to status" },
    { key: "AUTO_RECORDING", label: "Auto Recording", description: "Auto-recording presence" },
    { key: "AUTO_TYPING", label: "Auto Typing", description: "Auto-typing presence" },
    { key: "AUTO_REACT", label: "Auto React", description: "React to every message" },
  ];

  const securityFeatures = [
    { key: "ANTI_LINK", label: "Anti Link", description: "Remove members posting links" },
    { key: "DELETE_LINK", label: "Delete Links", description: "Auto-delete group links" },
    { key: "ANTI_CALL", label: "Anti Call", description: "Auto-reject calls" },
    { key: "ANTI_BAD_WORD", label: "Anti Bad Words", description: "Auto-delete bad words" },
    { key: "ANTI_DELETE", label: "Anti Delete", description: "Show deleted messages" },
    { key: "WELCOME", label: "Welcome Messages", description: "Enable welcome/goodbye" },
    { key: "ADMIN_EVENTS", label: "Admin Events", description: "Notify admin changes" },
    { key: "READ_MESSAGE", label: "Read Messages", description: "Mark all messages as read" },
  ];

  return (
    <div className="animate-slide-in">
      <div className="glass-card rounded-2xl p-8 neon-border">
        <div className="text-center mb-8">
          <h2 className="text-3xl font-bold gradient-text mb-4">
            Configure EDITH-MD
          </h2>
          <p className="text-slate-400 text-lg">
            Set up your bot's environment variables for optimal performance
          </p>
        </div>

        <form onSubmit={form.handleSubmit(handleSubmit)} className="space-y-6">
          {/* Required Variables Section */}
          <div className="glass-card rounded-xl p-6 border-success/30">
            <h3 className="text-xl font-semibold text-success mb-4 flex items-center">
              <Star className="mr-2 h-5 w-5" />
              Required Configuration
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Session ID *
                </Label>
                <Textarea
                  {...form.register("SESSION_ID")}
                  placeholder="Put your Baileys session-id here (Base64)"
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white placeholder-slate-500 h-20 resize-none"
                />
                {form.formState.errors.SESSION_ID && (
                  <p className="text-red-400 text-xs">
                    {form.formState.errors.SESSION_ID.message}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Menu Image URL *
                </Label>
                <Input
                  {...form.register("MENU_IMAGE_URL")}
                  type="url"
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                />
                {form.formState.errors.MENU_IMAGE_URL && (
                  <p className="text-red-400 text-xs">
                    {form.formState.errors.MENU_IMAGE_URL.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* Bot Settings Section */}
          <div className="glass-card rounded-xl p-6 border-cyan/30">
            <h3 className="text-xl font-semibold text-cyan mb-4 flex items-center">
              <Bot className="mr-2 h-5 w-5" />
              Bot Settings
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Bot Name
                </Label>
                <Input
                  {...form.register("BOT_NAME")}
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Owner Name
                </Label>
                <Input
                  {...form.register("OWNER_NAME")}
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Owner Number
                </Label>
                <Input
                  {...form.register("OWNER_NUMBER")}
                  type="tel"
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Prefix
                </Label>
                <Input
                  {...form.register("PREFIX")}
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Mode
                </Label>
                <Select
                  value={form.watch("MODE")}
                  onValueChange={(value) => form.setValue("MODE", value as any)}
                >
                  <SelectTrigger className="cyber-input w-full px-4 py-3 rounded-lg text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="public">Public</SelectItem>
                    <SelectItem value="private">Private</SelectItem>
                    <SelectItem value="inbox">Inbox</SelectItem>
                    <SelectItem value="group">Group</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-medium text-slate-300">
                  Sticker Pack Name
                </Label>
                <Input
                  {...form.register("STICKER_NAME")}
                  className="cyber-input w-full px-4 py-3 rounded-lg text-white"
                />
              </div>
            </div>
          </div>

          {/* Auto Features Section */}
          <div className="glass-card rounded-xl p-6 border-purple/30">
            <h3 className="text-xl font-semibold text-purple mb-4 flex items-center">
              <Bot className="mr-2 h-5 w-5" />
              Auto Features
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {autoFeatures.map((feature) => (
                <div key={feature.key} className="flex items-center justify-between p-3 glass-card rounded-lg">
                  <div>
                    <Label className="text-sm font-medium text-slate-300">
                      {feature.label}
                    </Label>
                    <p className="text-xs text-slate-500">{feature.description}</p>
                  </div>
                  <Switch
                    checked={form.watch(feature.key as keyof ConfigData) as boolean}
                    onCheckedChange={(checked) =>
                      form.setValue(feature.key as keyof ConfigData, checked as any)
                    }
                  />
                </div>
              ))}
            </div>

            <div className="mt-4 space-y-2">
              <Label className="text-sm font-medium text-slate-300">
                Auto Status Message
              </Label>
              <Input
                {...form.register("AUTO_STATUS_MSG")}
                className="cyber-input w-full px-4 py-3 rounded-lg text-white"
              />
            </div>
          </div>

          {/* Security & Moderation Section */}
          <div className="glass-card rounded-xl p-6 border-red-500/30">
            <h3 className="text-xl font-semibold text-red-400 mb-4 flex items-center">
              <Shield className="mr-2 h-5 w-5" />
              Security & Moderation
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {securityFeatures.map((feature) => (
                <div key={feature.key} className="flex items-center justify-between p-3 glass-card rounded-lg">
                  <div>
                    <Label className="text-sm font-medium text-slate-300">
                      {feature.label}
                    </Label>
                    <p className="text-xs text-slate-500">{feature.description}</p>
                  </div>
                  <Switch
                    checked={form.watch(feature.key as keyof ConfigData) as boolean}
                    onCheckedChange={(checked) =>
                      form.setValue(feature.key as keyof ConfigData, checked as any)
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-between items-center pt-6">
            <Button
              type="button"
              onClick={onBack}
              variant="outline"
              className="px-6 py-3 rounded-lg border-slate-600 text-slate-400 hover:border-slate-400"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Verification
            </Button>

            <Button
              type="submit"
              disabled={isLoading}
              className="cyber-button px-8 py-3 rounded-lg font-semibold text-black"
            >
              {isLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-black mr-2" />
                  Processing...
                </>
              ) : (
                <>
                  Proceed to Deployment
                  <ArrowRight className="ml-2 h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
