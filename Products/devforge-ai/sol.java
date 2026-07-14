import java.io.*;

public class sol {
    public static void main(String[] args) throws Exception {
        BufferedReader br = new BufferedReader(new InputStreamReader(System.in));

        int t = Integer.parseInt(br.readLine());

        StringBuilder out = new StringBuilder();

        while (t-- > 0) {
            long n = Long.parseLong(br.readLine());
            long temp = n;
            long ans = 1;

            for (long p = 2; p * p <= temp; p += (p == 2 ? 1 : 2)) {
                if (temp % p == 0) {
                    int cnt = 0;
                    while (temp % p == 0) {
                        temp /= p;
                        cnt++;
                    }

                    long need = (cnt + n - 1) / n; // ceil(cnt / n)

                    for (int i = 0; i < need; i++) {
                        ans *= p;
                    }
                }
            }

            if (temp > 1) {
                // remaining prime has exponent 1
                long need = (1 + n - 1) / n;
                for (int i = 0; i < need; i++) {
                    ans *= temp;
                }
            }

            out.append(ans).append('\n');
        }

        System.out.print(out);
    }
}