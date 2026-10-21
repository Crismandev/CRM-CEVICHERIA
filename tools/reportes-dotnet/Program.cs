using System;
using System.IO;
using System.Net.Http;
using System.Net.Http.Headers;
using System.Text;
using System.Text.Json;
using System.Threading.Tasks;
using System.Collections.Generic;

namespace ReportesDotnet
{
    class Program
    {
        private static readonly HttpClient client = new HttpClient();

        static async Task Main(string[] args)
        {
            Console.ForegroundColor = ConsoleColor.Cyan;
            Console.WriteLine("==============================================================");
            Console.WriteLine("  CEVICHERIA EL PUERTO - HERRAMIENTA DE REPORTES (.NET 8)");
            Console.WriteLine("  Exportador de Comprobantes de Venta a Formato CSV");
            Console.WriteLine("==============================================================");
            Console.ResetColor();

            string baseUrl = Environment.GetEnvironmentVariable("API_URL") ?? "http://localhost:8080/api";
            string email = Environment.GetEnvironmentVariable("ADMIN_EMAIL") ?? "admin@elpuerto.com";
            string password = Environment.GetEnvironmentVariable("ADMIN_PASSWORD") ?? "Admin123*";
            string outputFile = args.Length > 0 ? args[0] : "ventas_reporte.csv";

            try
            {
                // 1. Autenticación con Backend Spring Boot
                Console.WriteLine($"\n[1/3] Autenticando en backend ({baseUrl}/auth/login)...");
                var loginPayload = new { email = email, password = password };
                var loginContent = new StringContent(JsonSerializer.Serialize(loginPayload), Encoding.UTF8, "application/json");

                var loginResponse = await client.PostAsync($"{baseUrl}/auth/login", loginContent);
                if (!loginResponse.IsSuccessStatusCode)
                {
                    Console.ForegroundColor = ConsoleColor.Red;
                    Console.WriteLine($"[ERROR] Falló la autenticación. Código HTTP: {loginResponse.StatusCode}");
                    Console.ResetColor();
                    return;
                }

                string loginJson = await loginResponse.Content.ReadAsStringAsync();
                using var loginDoc = JsonDocument.Parse(loginJson);
                string token = loginDoc.RootElement.GetProperty("token").GetString() ?? "";

                Console.ForegroundColor = ConsoleColor.Green;
                Console.WriteLine("  ✓ Autenticación exitosa. Token JWT obtenido.");
                Console.ResetColor();

                // 2. Consulta de Comprobantes de Venta
                Console.WriteLine($"\n[2/3] Consultando comprobantes emitidos ({baseUrl}/comprobantes)...");
                client.DefaultRequestHeaders.Authorization = new AuthenticationHeaderValue("Bearer", token);

                var ventasResponse = await client.GetAsync($"{baseUrl}/comprobantes");
                if (!ventasResponse.IsSuccessStatusCode)
                {
                    Console.ForegroundColor = ConsoleColor.Red;
                    Console.WriteLine($"[ERROR] Falló la consulta de ventas. Código HTTP: {ventasResponse.StatusCode}");
                    Console.ResetColor();
                    return;
                }

                string ventasJson = await ventasResponse.Content.ReadAsStringAsync();
                using var ventasDoc = JsonDocument.Parse(ventasJson);
                var rootArray = ventasDoc.RootElement;

                int count = rootArray.GetArrayLength();
                Console.WriteLine($"  ✓ Se recuperaron {count} comprobantes registrados.");

                // 3. Generación y Exportación de CSV
                Console.WriteLine($"\n[3/3] Exportando registros a '{outputFile}'...");
                var csv = new StringBuilder();
                csv.AppendLine("ID_COMPROBANTE,SERIE_CORRELATIVO,FECHA_EMISION,TIPO,DOC_CLIENTE,METODO_PAGO,SUBTOTAL,IGV,TOTAL,MONTO_RECIBIDO,VUELTO,ESTADO");

                foreach (var item in rootArray.EnumerateArray())
                {
                    int id = item.GetProperty("idComprobante").GetInt32();
                    string serie = item.GetProperty("serieCorrelativo").GetString() ?? "";
                    string fecha = item.GetProperty("fechaEmision").GetString() ?? "";
                    string tipo = item.GetProperty("tipoComprobante").GetString() ?? "";
                    string doc = item.TryGetProperty("documentoCliente", out var docProp) ? docProp.GetString() ?? "" : "";
                    string metodo = item.GetProperty("metodoPago").GetString() ?? "";
                    decimal subtotal = item.GetProperty("subtotal").GetDecimal();
                    decimal igv = item.GetProperty("igv").GetDecimal();
                    decimal total = item.GetProperty("montoTotal").GetDecimal();
                    decimal recibido = item.TryGetProperty("montoRecibido", out var rProp) ? rProp.GetDecimal() : total;
                    decimal vuelto = item.TryGetProperty("vuelto", out var vProp) ? vProp.GetDecimal() : 0;
                    string estado = item.GetProperty("estado").GetString() ?? "";

                    csv.AppendLine($"{id},\"{serie}\",\"{fecha}\",\"{tipo}\",\"{doc}\",\"{metodo}\",{subtotal},{igv},{total},{recibido},{vuelto},\"{estado}\"");
                }

                await File.WriteAllTextAsync(outputFile, csv.ToString(), Encoding.UTF8);

                Console.ForegroundColor = ConsoleColor.Green;
                Console.WriteLine($"\n[EXITO] Archivo generado exitosamente en: {Path.GetFullPath(outputFile)}");
                Console.WriteLine($"Total de filas exportadas: {count}");
                Console.ResetColor();
            }
            catch (Exception ex)
            {
                Console.ForegroundColor = ConsoleColor.Red;
                Console.WriteLine($"\n[EXCEPCION] Error durante la ejecución: {ex.Message}");
                Console.ResetColor();
            }
        }
    }
}
