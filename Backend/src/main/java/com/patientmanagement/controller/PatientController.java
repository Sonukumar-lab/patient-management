package com.patientmanagement.controller;


import com.patientmanagement.model.Patient;
import com.patientmanagement.repository.PatientRepository;
import org.springframework.web.bind.annotation.*;
import org.springframework.http.ResponseEntity;
import java.util.List;
import java.util.Map;
import java.util.Optional;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/patients")
public class PatientController {
    private final PatientRepository repo;
    public PatientController(PatientRepository repo){ this.repo = repo; }

    @GetMapping
    public List<Patient> all() { return repo.findAll(); }

    @GetMapping("/{id}")
    public ResponseEntity<Patient> getOne(@PathVariable Long id){
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    @PreAuthorize("hasRole('ADMIN') or hasRole('USER')")
    @PostMapping
    public ResponseEntity<Patient> create(@RequestBody Patient p){
        Patient saved = repo.save(p);
        return ResponseEntity.ok(saved);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @PutMapping("/{id}")
    public ResponseEntity<Patient> update(@PathVariable Long id, @RequestBody Patient p){
        Optional<Patient> op = repo.findById(id);
        if(op.isEmpty()) return ResponseEntity.notFound().build();
        Patient exist = op.get();
        exist.setName(p.getName());
        exist.setAge(p.getAge());
        exist.setGender(p.getGender());
        exist.setDiagnosis(p.getDiagnosis());
        exist.setPhone(p.getPhone());
        exist.setAddress(p.getAddress());
        repo.save(exist);
        return ResponseEntity.ok(exist);
    }

    @PreAuthorize("hasRole('ADMIN')")
    @DeleteMapping("/{id}")
    public ResponseEntity<?> delete(@PathVariable Long id){
        if(!repo.existsById(id)) return ResponseEntity.notFound().build();
        repo.deleteById(id);
        return ResponseEntity.ok(Map.of("message","Deleted"));
    }
}
