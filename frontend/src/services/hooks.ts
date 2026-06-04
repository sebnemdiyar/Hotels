import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import api from "./api";
import type { PlacesResponse } from "../components/types";
import type { FilterParams, PlaceFormValues, PlaceResponse } from "../types";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";

/*
 ! useQuery
 * useQuery hook'una api isteğinin ismini (queryKey) ve api'a istek atan fonksiyonu (queryFn) verilir.

 * useQuery otomatik olarak sayfa yüklenince api isteğini atıyor ve gelen yanıta göre state yönetimi yapıyor.
  
 * isLoading, error ,data gibi state'leri bizim için yönetir ve gereksiz kod kalabalığını önler 

 * hata durumunda 3 kez api isteği atar 3'ünde de olumsuz yanıt alırsa error state'ini günceller
 * * anlık sunucu hatalarının önüne geçer
  
 * useQuery() api'dan gelen cevabı cache'de (önbellekte) saklar.
 * * aynı isteği birden fazla component'ta kullandığımızda ilk isteğin ardından atılan bütün isteklerde cache'deki veriyi kullanır.
 * * bununla birlikte redux ve context gibi state yönetim araçlarına asenkron state yönetimi için gerek duyulmaz
 */

export const useGetPlaces = (params?: FilterParams) =>
  useQuery({
    queryKey: ["places", params], // params her değiştiğinde tekrar api isteği at
    queryFn: () => api.get<PlacesResponse>("/places", { params }),
    select: (res) => res.data.places, // data state'inde tutulacak veriyi belirle. select yerine api.get("/places") devamına ".then((res)=>res.data.places)" yazarak ta aynı sonucu alırız.
    retry: 2, // hata durumunda kaç kez tekrar deneme yapılacak
    retryDelay: 1000, // tekrar denemeler arası bekleme süresi
  });

export const useCreatePlace = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: PlaceFormValues) => api.post("/places", values),
    onSuccess: (res) => {
      // bildirim gönder
      toast.success("Yeni konum oluşturuldu");
      // detay sayfasına yönlendir
      navigate(`/place/${res.data.place.id}`);
      // cache'deki konaklama verisini tazele (tekrar api'dan al)
      queryClient.invalidateQueries({ queryKey: ["places"] });
    },
    onError: (err) => {
      toast.error(`Bir hata oluştu: ${err.message}`);
    },
  });
};

export const useGetPlace = (id?: string) =>
  useQuery({
    queryKey: ["place", id],
    queryFn: () => api.get<PlaceResponse>(`/place/${id}`),
    select: (res) => res.data.place,
    enabled: !!id,
  });

// enabled değerini boolean yapmak için "!!id" kullandık. bunun yerine aşağıdakileri de yazabiliriz ama bu en kısa kod.
// Boolean (id) fonksiyonu
// id ? true : false

export const useDeletePlace = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  return useMutation({
    // api isteği atan fonksiyon
    mutationFn: (id: string) => api.delete(`/place/${id}`),
    // istek başarılı olursa
    onSuccess: () => {
      toast.success("Başarıyla silindi");
      // cache'deki konaklama verisini tazele (tekrar api'dan al)
      queryClient.invalidateQueries({ queryKey: ["places"] });
      navigate("/");
    },
    // istek başarısız olursa
    onError: () => {
      toast.error("Bir hata oluştu");
    },
  });
};
