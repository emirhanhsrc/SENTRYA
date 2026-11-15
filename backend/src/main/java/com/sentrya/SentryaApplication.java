package com.sentrya;

import com.sentrya.domain.Camera;
import com.sentrya.domain.CameraRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

@SpringBootApplication
public class SentryaApplication {

    public static void main(String[] args) {
        SpringApplication.run(SentryaApplication.class, args);
    }

    @Bean
    CommandLineRunner initDatabase(CameraRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                Camera cam = new Camera();
                cam.setId("okam-3038-default");
                cam.setName("Living Room PTZ");
                cam.setModel("OKAM 3038 (VSTARCAM OEM)");
                cam.setSerialNumber("VE1835503ZFUK");
                cam.setHost("192.168.1.113");
                cam.setRtspPort(10554);
                cam.setOnvifPort(10080);
                cam.setMainStreamPath("/tcp/av0_0");
                cam.setSubStreamPath("/tcp/av0_1");
                cam.setPtzSupported(true);
                cam.setOnline(true);
                repository.save(cam);
            }
        };
    }
}
