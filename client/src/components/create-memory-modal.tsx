import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { isUnauthorizedError } from "@/lib/authUtils";
import { apiRequest } from "@/lib/queryClient";
import { insertMemorySchema } from "@shared/schema";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  X, 
  Upload, 
  Calendar as CalendarIcon, 
  MapPin, 
  Heart,
  Lock,
  Users,
  Globe
} from "lucide-react";
import { format } from "date-fns";
import { es } from "date-fns/locale";

const createMemorySchema = insertMemorySchema.extend({
  emotionIds: z.array(z.string()).optional(),
});

type CreateMemoryFormData = z.infer<typeof createMemorySchema>;

interface CreateMemoryModalProps {
  open: boolean;
  onClose: () => void;
  onMemoryCreated: () => void;
}

export default function CreateMemoryModal({ open, onClose, onMemoryCreated }: CreateMemoryModalProps) {
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState<Date>();
  const [selectedEmotions, setSelectedEmotions] = useState<string[]>([]);

  const { data: emotions = [] } = useQuery<any[]>({
    queryKey: ["/api/emotions"],
    retry: false,
  });

  const form = useForm<CreateMemoryFormData>({
    resolver: zodResolver(createMemorySchema),
    defaultValues: {
      title: "",
      content: "",
      location: "",
      visibility: "private",
      mediaUrls: [],
      mediaTypes: [],
    },
  });

  const createMemoryMutation = useMutation({
    mutationFn: async (data: CreateMemoryFormData & { emotionIds?: string[] }) => {
      const response = await apiRequest("POST", "/api/memories", data);
      return response.json();
    },
    onSuccess: () => {
      form.reset();
      setSelectedDate(undefined);
      setSelectedEmotions([]);
      onMemoryCreated();
      toast({
        title: "¡Memoria creada!",
        description: "Tu memoria ha sido guardada exitosamente.",
      });
    },
    onError: (error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "You are logged out. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: "No se pudo crear la memoria. Inténtalo de nuevo.",
        variant: "destructive",
      });
    },
  });

  const onSubmit = (data: CreateMemoryFormData) => {
    if (!isAuthenticated) return;

    const submitData = {
      ...data,
      memoryDate: selectedDate?.toISOString(),
      emotionIds: selectedEmotions,
    };

    createMemoryMutation.mutate(submitData);
  };

  const handleEmotionToggle = (emotionId: string) => {
    setSelectedEmotions(prev => 
      prev.includes(emotionId) 
        ? prev.filter(id => id !== emotionId)
        : [...prev, emotionId]
    );
  };

  const visibilityOptions = [
    { value: "private", label: "Privada", icon: Lock, description: "Solo tú puedes verla" },
    { value: "family", label: "Familiar", icon: Users, description: "Solo familia y amigos cercanos" },
    { value: "public", label: "Pública", icon: Globe, description: "Toda la comunidad puede verla" },
  ];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto" data-testid="modal-create-memory">
        <DialogHeader>
          <DialogTitle className="text-2xl font-serif font-semibold text-foreground">
            Crear Nueva Memoria
          </DialogTitle>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            {/* Title */}
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Título de la memoria *</FormLabel>
                  <FormControl>
                    <Input 
                      placeholder="Ej: Nuestra boda en la playa"
                      {...field}
                      data-testid="input-memory-title"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Content */}
            <FormField
              control={form.control}
              name="content"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Describe tu memoria *</FormLabel>
                  <FormControl>
                    <Textarea 
                      placeholder="Cuéntanos sobre este momento especial... ¿Qué pasó? ¿Cómo te sentiste? ¿Qué lo hizo memorable?"
                      className="min-h-[120px]"
                      {...field}
                      data-testid="textarea-memory-content"
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Date and Location Row */}
            <div className="grid md:grid-cols-2 gap-4">
              {/* Memory Date */}
              <div className="space-y-2">
                <FormLabel>Fecha del recuerdo</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant="outline"
                      className="w-full justify-start text-left font-normal"
                      data-testid="button-select-date"
                    >
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {selectedDate ? (
                        format(selectedDate, "d 'de' MMMM 'de' yyyy", { locale: es })
                      ) : (
                        <span>Seleccionar fecha</span>
                      )}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={selectedDate}
                      onSelect={setSelectedDate}
                      disabled={(date) => date > new Date()}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>

              {/* Location */}
              <FormField
                control={form.control}
                name="location"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Lugar</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                        <Input 
                          placeholder="Ej: Cartagena, Colombia"
                          className="pl-10"
                          {...field}
                          data-testid="input-memory-location"
                        />
                      </div>
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Emotions */}
            <div className="space-y-3">
              <FormLabel>¿Qué emociones describe esta memoria?</FormLabel>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {emotions.map((emotion: any) => (
                  <label
                    key={emotion.id}
                    className={`flex items-center space-x-2 p-3 rounded-lg border cursor-pointer transition-colors ${
                      selectedEmotions.includes(emotion.id)
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:bg-muted/50'
                    }`}
                    data-testid={`emotion-${emotion.id}`}
                  >
                    <Checkbox
                      checked={selectedEmotions.includes(emotion.id)}
                      onCheckedChange={() => handleEmotionToggle(emotion.id)}
                    />
                    <span className="text-lg">{emotion.icon}</span>
                    <span className="text-sm font-medium">{emotion.name}</span>
                  </label>
                ))}
              </div>
            </div>

            {/* Media Upload Placeholder */}
            <div className="space-y-3">
              <FormLabel>Fotos, audios o videos</FormLabel>
              <div className="border-2 border-dashed border-border rounded-lg p-8 text-center">
                <Upload className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground mb-2">
                  Arrastra archivos aquí o haz clic para seleccionar
                </p>
                <p className="text-xs text-muted-foreground">
                  Formatos soportados: JPG, PNG, MP3, MP4 (máx. 10MB cada uno)
                </p>
                <Button variant="outline" className="mt-4" type="button" data-testid="button-upload-media">
                  <Upload className="w-4 h-4 mr-2" />
                  Seleccionar archivos
                </Button>
              </div>
            </div>

            {/* Privacy */}
            <FormField
              control={form.control}
              name="visibility"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>¿Quién puede ver esta memoria?</FormLabel>
                  <Select onValueChange={field.onChange} value={field.value}>
                    <FormControl>
                      <SelectTrigger data-testid="select-visibility">
                        <SelectValue placeholder="Seleccionar privacidad" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {visibilityOptions.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                          <div className="flex items-center space-x-2">
                            <option.icon className="w-4 h-4" />
                            <div>
                              <div className="font-medium">{option.label}</div>
                              <div className="text-xs text-muted-foreground">{option.description}</div>
                            </div>
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Form Actions */}
            <div className="flex items-center justify-end space-x-4 pt-6 border-t border-border">
              <Button 
                type="button" 
                variant="outline" 
                onClick={onClose}
                data-testid="button-cancel-memory"
              >
                Cancelar
              </Button>
              <Button 
                type="submit" 
                disabled={createMemoryMutation.isPending || !form.formState.isValid}
                className="bg-primary hover:bg-primary/90 text-primary-foreground"
                data-testid="button-save-memory"
              >
                {createMemoryMutation.isPending ? (
                  <>
                    <div className="w-4 h-4 border-2 border-primary-foreground border-t-transparent rounded-full animate-spin mr-2" />
                    Guardando...
                  </>
                ) : (
                  <>
                    <Heart className="w-4 h-4 mr-2" />
                    Guardar Memoria
                  </>
                )}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
